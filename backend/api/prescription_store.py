"""Persistence for reviewed prescriptions and patient-reported dose history."""
import base64
import hashlib
import json
import uuid
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from cryptography.fernet import Fernet
from fastapi import HTTPException

from . import store
from .prescription_schedule import occurrences

UTC = timezone.utc
DAY = 86400
SOURCE_RETENTION = 30 * DAY


def source_cipher():
    secret = (store.HOME / "issuer.pem").read_bytes()
    key = hashlib.sha256(b"Dose Rehearsal prescription encryption v1\0" + secret).digest()
    return Fernet(base64.urlsafe_b64encode(key))


def purge_sources(c, now):
    expired = c.execute(
        "SELECT id, patient FROM rx_prescriptions WHERE source IS NOT NULL AND created < ?",
        (now - SOURCE_RETENTION,),
    ).fetchall()
    for row in expired:
        c.execute("UPDATE rx_prescriptions SET source=NULL WHERE id=?", (row["id"],))
        audit(c, row["patient"], "system", row["id"], "source expired", {}, now)


def uid():
    return str(uuid.uuid4())


def dump(value):
    return store.canon(value).decode()


def audit(c, patient, actor, entity, event, data, now):
    c.execute(
        "INSERT INTO rx_audit(patient,actor,entity,event,data,created) VALUES(?,?,?,?,?,?)",
        (patient, actor, entity, event, dump(data), now),
    )


def one(c, query, values, message="Record unavailable"):
    row = c.execute(query, values).fetchone()
    if row is None:
        raise HTTPException(404, message)
    return row


def active(c, patient):
    return c.execute("SELECT * FROM rx_plans WHERE patient=? AND ends IS NULL", (patient,)).fetchone()


def plan_view(plan):
    return {
        "id": plan["id"], "version": plan["version"], "timezone": plan["zone"],
        "approved_at": plan["starts"], "medications": json.loads(plan["medications"]),
    } if plan else None


def materialize(c, patient, first, last):
    """Dates here are plan-local calendar labels. Clip each occurrence to its plan life."""
    plans = c.execute("SELECT * FROM rx_plans WHERE patient=?", (patient,)).fetchall()
    for plan in plans:
        zone = ZoneInfo(plan["zone"])
        meds = json.loads(plan["medications"])
        approved_day = datetime.fromtimestamp(plan["starts"], zone).date()
        day = max(first, approved_day)
        final_day = min(last, datetime.fromtimestamp(plan["ends"], zone).date()) if plan["ends"] is not None else last
        while day <= final_day:
            for med in meds:
                for rule, due, closes in occurrences(med, zone, day):
                    if due < plan["starts"] or (plan["ends"] is not None and due >= plan["ends"]):
                        continue
                    key = dump([plan["id"], med["id"], day.isoformat(), rule["time"]])
                    c.execute(
                        "INSERT OR IGNORE INTO rx_occurrences VALUES(?,?,?,?,?,?,?)",
                        (store.sha(key.encode()), plan["id"], med["id"], day.isoformat(), rule["slot"], due, closes),
                    )
            day += timedelta(days=1)


ROWS = """
SELECT o.*, p.version, p.medications, p.ends, i.status AS intake_status, i.actual, i.confirmed,
       (SELECT s.id FROM rx_scans s WHERE s.occurrence=o.id ORDER BY s.created DESC, s.rowid DESC LIMIT 1) AS scan_id,
       (SELECT s.result FROM rx_scans s WHERE s.occurrence=o.id ORDER BY s.created DESC, s.rowid DESC LIMIT 1) AS scan_result
FROM rx_occurrences o JOIN rx_plans p ON p.id=o.plan
LEFT JOIN rx_intake i ON i.occurrence=o.id
"""


def occurrence(c, patient, ident):
    return one(c, ROWS + " WHERE p.patient=? AND o.id=?", (patient, ident))


def medicine(row):
    return next(m for m in json.loads(row["medications"]) if m["id"] == row["medication"])


def view(row, now):
    scan = json.loads(row["scan_result"]) if row["scan_result"] else None
    if row["intake_status"]:
        state = row["intake_status"]
    elif row["ends"] is not None and row["due"] >= row["ends"]:
        state = "cancelled"
    elif now >= row["closes"]:
        state = "missed"
    else:
        state = {"green": "matched", "red": "mismatch", "amber": "needs_review"}.get(
            scan["overall_verdict"] if scan else None, "pending"
        )
    return {
        "id": row["id"], "plan_id": row["plan"], "plan_version": row["version"],
        "medicine": medicine(row), "day": row["day"], "slot": row["slot"], "due": row["due"],
        "closes": row["closes"], "status": state, "scan": scan, "actual": row["actual"],
        "confirmed_at": row["confirmed"],
        "can_scan": state in {"pending", "matched", "mismatch", "needs_review"} and row["due"] - 1800 <= now < row["closes"],
        "can_record": state in {"pending", "matched", "mismatch", "needs_review"} and row["due"] <= now < row["closes"],
    }


def zone_today(c, patient, now):
    plan = active(c, patient)
    return datetime.fromtimestamp(now, ZoneInfo(plan["zone"]) if plan else UTC).date()


def list_doses(c, patient, first, last, now):
    materialize(c, patient, first, last)
    rows = c.execute(
        ROWS + " WHERE p.patient=? AND o.day BETWEEN ? AND ? AND (p.ends IS NULL OR o.due<p.ends) ORDER BY o.due,o.id",
        (patient, first.isoformat(), last.isoformat()),
    )
    return [view(row, now) for row in rows]


def totals(rows, now):
    counts = Counter(row["status"] for row in rows)
    eligible = sum(row["due"] <= now for row in rows)
    return {
        "scheduled": len(rows), "eligible": eligible, "taken": counts["taken"],
        "partial": counts["partial"], "missed": counts["missed"], "skipped": counts["skipped"],
        "pending": sum(counts[s] for s in ("pending", "matched", "needs_review", "mismatch")),
        "percentage": round(100 * counts["taken"] / eligible, 1) if eligible else None,
    }


def history(rows, now, today):
    daily, weekly, monthly, by_medicine, slots = (defaultdict(list) for _ in range(5))
    for row in rows:
        day = date.fromisoformat(row["day"])
        daily[row["day"]].append(row)
        weekly[(day - timedelta(days=day.weekday())).isoformat()].append(row)
        monthly[row["day"][:7]].append(row)
        by_medicine[row["medicine"]["canonical"]].append(row)
        if day == today:
            slots[row["slot"]].append(row)
    days = {key: totals(value, now) for key, value in daily.items()}
    streak = 0
    day = today
    if not days.get(day.isoformat(), {}).get("eligible"):
        day -= timedelta(days=1)
    while days.get(day.isoformat(), {}).get("percentage") == 100:
        streak += 1
        day -= timedelta(days=1)
    return {
        "summary": totals(rows, now), "daily": days,
        "weekly": {key: totals(value, now) for key, value in weekly.items()},
        "monthly": {key: totals(value, now) for key, value in monthly.items()},
        "medicines": {key: totals(value, now) for key, value in by_medicine.items()},
        "slots": {key: totals(value, now) for key, value in slots.items()},
        "missed": [row for row in rows if row["status"] == "missed"], "streak": streak,
    }

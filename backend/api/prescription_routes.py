"""Synthetic prescription, review, patient session and caregiver endpoints."""
import json
import os
import re
import secrets
import sqlite3
import time
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Form, HTTPException, Query, Request, Response, UploadFile
from PIL import UnidentifiedImageError
from PIL.Image import DecompressionBombError as ImageError
from pydantic import Field
from pypdf.errors import PdfReadError

from . import identity, prescription_agents as agents, prescription_reminders as push, prescription_store as db, store
from .domain import Strict
from .prescription_models import Approval, PackageRead
from .prescription_schedule import match, review_plan

router = APIRouter(prefix="/api")
COOKIE = "dose_patient"
SESSION_HOURS = 8


class Credentials(Strict):
    login: str = Field(pattern=r"^[A-Za-z0-9._-]{3,40}$")
    password: str = Field(min_length=12, max_length=200)


class Quantity(Strict):
    quantity: float = Field(gt=0, strict=True, allow_inf_nan=False)


class Invitation(Strict):
    code: str = Field(min_length=30, max_length=100)


class Preference(Strict):
    enabled: bool
    lead_minutes: int = Field(ge=0, le=120)


class ScanKey(Strict):
    occurrence_id: str = Field(min_length=64, max_length=64)


def rate(who, limit):
    bucket = int(time.time() // 60)
    with store.db(True) as c:
        c.execute("DELETE FROM rx_request_limits WHERE bucket < ?", (bucket - 1,))
        count = c.execute(
            """INSERT INTO rx_request_limits VALUES(?,?,1)
            ON CONFLICT(subject,bucket) DO UPDATE SET requests=requests+1 RETURNING requests""",
            (who, bucket),
        ).fetchone()[0]
    if count > limit:
        raise HTTPException(429, "Too many requests. Try again in a minute.")


def patient(request: Request):
    auth = request.headers.get("authorization", "")
    if auth.lower().startswith("bearer "):
        user = identity.session(auth[7:], "mobile")
        ident = "google:" + str(user["_id"])
    else:
        token = request.cookies.get(COOKIE)
        if not token:
            raise HTTPException(401, "Sign in to the fictional workspace")
        with store.db() as c:
            row = c.execute(
                "SELECT account FROM rx_sessions WHERE digest=? AND expires>?",
                (store.sha(token.encode()), time.time()),
            ).fetchone()
        if row is None:
            raise HTTPException(401, "Patient session expired")
        ident = row["account"]
    rate(ident, 120)
    return ident


def authenticate(body, request, response, create):
    rate("patient-auth:" + (request.client.host if request.client else "local"), 10)
    login = body.login.lower()
    now = time.time()
    token = secrets.token_urlsafe(32)
    with store.db(True) as c:
        if create:
            salt = secrets.token_bytes(16)
            ident = "local:" + db.uid()
            try:
                c.execute(
                    "INSERT INTO rx_accounts VALUES(?,?,?,?)",
                    (ident, login, salt.hex(), identity._password(body.password, salt)),
                )
            except sqlite3.IntegrityError as exc:
                raise HTTPException(409, "That fictional account name is already in use") from exc
        else:
            row = c.execute("SELECT * FROM rx_accounts WHERE login=?", (login,)).fetchone()
            salt = bytes.fromhex(row["salt"]) if row else bytes(16)
            calculated = identity._password(body.password, salt)
            if not row or not secrets.compare_digest(row["password_hash"], calculated):
                raise HTTPException(401, "Account name or password is incorrect")
            ident = row["id"]
        c.execute("DELETE FROM rx_sessions WHERE expires<=?", (now,))
        c.execute("INSERT INTO rx_sessions VALUES(?,?,?)", (store.sha(token.encode()), ident, now + SESSION_HOURS * 3600))
    response.set_cookie(COOKIE, token, httponly=True, secure=os.getenv("COOKIE_SECURE") == "1", samesite="strict", max_age=SESSION_HOURS * 3600)
    return {"id": ident}


@router.post("/patient/register", status_code=201)
def register(body: Credentials, request: Request, response: Response):
    return authenticate(body, request, response, True)


@router.post("/patient/login")
def login(body: Credentials, request: Request, response: Response):
    return authenticate(body, request, response, False)


@router.get("/patient/me")
def me(ident=Depends(patient)):
    return {"id": ident}


@router.post("/patient/logout")
def logout(request: Request, response: Response):
    token = request.cookies.get(COOKIE)
    if token:
        with store.db(True) as c:
            c.execute("DELETE FROM rx_sessions WHERE digest=?", (store.sha(token.encode()),))
    response.delete_cookie(COOKIE)
    return {"ok": True}


def prescription(c, ident, patient_id=None, clinic=None):
    if patient_id is not None:
        return db.one(c, "SELECT * FROM rx_prescriptions WHERE id=? AND patient=?", (ident, patient_id))
    return db.one(c, "SELECT * FROM rx_prescriptions WHERE id=? AND clinic=?", (ident, clinic))


def preview(row):
    return {
        "id": row["id"], "revision": row["revision"], "created_at": row["created"],
        "source_type": row["source_type"], "source_available": row["source"] is not None,
        "draft": json.loads(row["extraction"]) if row["extraction"] else None,
        "engine": row["engine"], "provider_message": row["provider_message"],
        "patient": row["patient"],
        "approved": bool(row["approved"]) if "approved" in row.keys() else False,
    }


def uploaded(upload, text):
    if bool(upload) == bool(text):
        raise HTTPException(422, "Provide one fictional prescription file or text sample")
    if not upload:
        kind, raw = "text", text.encode("utf-8")
    else:
        raw = upload.file.read(agents.LIMIT + 1)
        kind = "pdf" if raw.startswith(b"%PDF-") else "image"
    try:
        agents.check_source(raw, kind)
    except (UnidentifiedImageError, ImageError, PdfReadError, OSError, ValueError, EOFError, TypeError) as exc:
        raise HTTPException(422, "Use text or a readable PDF, JPG or PNG up to 6 MB") from exc
    return kind, raw



@router.post("/prescriptions/upload", status_code=201)
def upload_prescription(file: UploadFile | None = None, text: str | None = Form(None), synthetic: bool = Form(False), ident=Depends(patient)):
    if not synthetic:
        raise HTTPException(422, "Confirm that this is a fictional prescription")
    kind, raw = uploaded(file, text)
    now = time.time()
    prescription_id = db.uid()
    with store.db(True) as c:
        db.purge_sources(c, now)
        c.execute(
            "INSERT INTO rx_prescriptions(id,patient,clinic,source_type,source,created) VALUES(?,?,?,?,?,?)",
            (prescription_id, ident, os.getenv("DOSE_PRESCRIPTION_CLINIC", "counter"), kind, db.source_cipher().encrypt(raw), now),
        )
        db.audit(c, ident, ident, prescription_id, "prescription uploaded", {"format": kind}, now)
    return {"id": prescription_id}


@router.get("/prescriptions")
def patient_prescriptions(ident=Depends(patient)):
    with store.db() as c:
        return [preview(row) for row in c.execute(
            "SELECT * FROM rx_prescriptions WHERE patient=? ORDER BY created DESC LIMIT 50", (ident,)
        )]


@router.get("/prescriptions/{ident}/draft")
def patient_draft(ident: str, owner=Depends(patient)):
    with store.db() as c:
        return preview(prescription(c, ident, patient_id=owner))


def provider_reader(owner, kind, raw, source_type, *, allow_provider=True):
    day = datetime.now(timezone.utc).date().isoformat()
    used = False

    def reserve():
        nonlocal used
        with store.db(True) as c:
            c.execute("INSERT OR IGNORE INTO rx_provider_usage(patient,day) VALUES(?,?)", (owner, day))
            changed = c.execute(
                "UPDATE rx_provider_usage SET requests=requests+1 WHERE patient=? AND day=? AND requests<20", (owner, day)
            ).rowcount
        used = used or bool(changed)
        return bool(changed)

    result, engine, message = agents.run(kind, raw, source_type, reserve, allow_provider=allow_provider)
    if used and message:
        with store.db(True) as c:
            c.execute("UPDATE rx_provider_usage SET errors=errors+1 WHERE patient=? AND day=?", (owner, day))
    return result, engine, message


@router.post("/prescriptions/{ident}/extract")
def extract(ident: str, owner=Depends(patient)):
    now = time.time()
    rate("extract:" + owner, 6)
    with store.db(True) as c:
        db.purge_sources(c, now)
        row = prescription(c, ident, patient_id=owner)
        if row["extraction"]:
            return preview(row)
        if not row["source"]:
            raise HTTPException(410, "The original prescription has expired")
        raw = db.source_cipher().decrypt(row["source"])
    draft, engine, message = provider_reader(owner, "prescription", raw, row["source_type"])
    with store.db(True) as c:
        changed = c.execute(
            """UPDATE rx_prescriptions SET extraction=?,engine=?,provider_message=?,revision=revision+1
            WHERE id=? AND extraction IS NULL""",
            (draft.model_dump_json(), engine, message, ident),
        ).rowcount
        if changed:
            db.audit(c, owner, owner, ident, "prescription transcribed", {"engine": engine}, time.time())
        return preview(prescription(c, ident, patient_id=owner))


@router.get("/plans/current")
def current(owner=Depends(patient)):
    with store.db() as c:
        return db.plan_view(db.active(c, owner))


@router.get("/doses/today")
def today(owner=Depends(patient)):
    now = time.time()
    with store.db(True) as c:
        day = db.zone_today(c, owner, now)
        return {"day": day, "doses": db.list_doses(c, owner, day, day, now)}


def scan_result(c, owner, ident, reading):
    row = db.occurrence(c, owner, ident)
    expected = []
    for member in c.execute(
        db.ROWS + " WHERE p.patient=? AND o.plan=? AND o.day=? AND (o.slot=? OR o.due=?)",
        (owner, row["plan"], row["day"], row["slot"], row["due"]),
    ):
        expected.append((member["id"], db.medicine(member)))
    return match(reading, expected, ident)


@router.post("/medicine-scans", status_code=201)
def scan(file: UploadFile, occurrence_id: str = Form(...), synthetic: bool = Form(False), owner=Depends(patient)):
    now = time.time()
    rate("scan:" + owner, 12)
    with store.db() as c:
        if not db.view(db.occurrence(c, owner, occurrence_id), now)["can_scan"]:
            raise HTTPException(409, "This dose is outside its scanning window")
    raw = file.file.read(agents.LIMIT + 1)
    try:
        agents.check_source(raw, "image")
    except (UnidentifiedImageError, ImageError, OSError, ValueError) as exc:
        raise HTTPException(422, "Use a single JPG or PNG up to 6 MB") from exc
    digest = store.sha(raw)
    with store.db() as c:
        cached = c.execute(
            """SELECT s.* FROM rx_scans s JOIN rx_occurrences o ON o.id=s.occurrence
            JOIN rx_plans p ON p.id=o.plan WHERE p.patient=? AND s.digest=? AND s.created>?
            ORDER BY s.created DESC LIMIT 1""",
            (owner, digest, now - 90),
        ).fetchone()
    if cached and (synthetic or cached["engine"] != "gemini"):
        reading, engine, message = PackageRead.model_validate_json(cached["reading"]), cached["engine"], None
    else:
        reading, engine, message = provider_reader(owner, "package", raw, "image", allow_provider=synthetic)
    now = time.time()
    with store.db(True) as c:
        if not db.view(db.occurrence(c, owner, occurrence_id), now)["can_scan"]:
            raise HTTPException(409, "The dose changed before the scan completed")
        result = scan_result(c, owner, occurrence_id, reading)
        ident = db.uid()
        c.execute(
            "INSERT INTO rx_scans VALUES(?,?,?,?,?,?,?)",
            (ident, occurrence_id, digest, reading.model_dump_json(), db.dump(result), engine, now),
        )
        db.audit(c, owner, owner, occurrence_id, "package scanned", {"scan_id": ident, **result}, now)
    return {"id": ident, "engine": engine, "provider_message": message, **result}


@router.post("/medicine-scans/{ident}/verify")
def verify(ident: str, body: ScanKey, owner=Depends(patient)):
    with store.db() as c:
        db.occurrence(c, owner, body.occurrence_id)
        reading = db.one(c, "SELECT result FROM rx_scans WHERE id=? AND occurrence=?", (ident, body.occurrence_id))
        return json.loads(reading["result"])


@router.post("/doses/{ident}/report-scan")
def report_scan(ident: str, owner=Depends(patient)):
    now = time.time()
    with store.db(True) as c:
        row = db.occurrence(c, owner, ident)
        if not row["scan_id"]:
            raise HTTPException(409, "Scan the package before reporting a result")
        db.audit(c, owner, owner, ident, "scan reported for review", {"scan_id": row["scan_id"]}, now)
    return {"ok": True}


def record(ident, owner, quantity=None):
    now = time.time()
    with store.db(True) as c:
        row = db.occurrence(c, owner, ident)
        previous = db.view(row, now)
        if row["intake_status"]:
            return previous
        if not previous["can_record"]:
            raise HTTPException(409, "This dose is outside its confirmation window")
        if quantity is not None and previous["status"] != "matched":
            raise HTTPException(409, "A matching package scan is required")
        planned = previous["medicine"]["dose_quantity"]
        state = "skipped" if quantity is None else "taken" if quantity == planned else "partial"
        c.execute("INSERT INTO rx_intake VALUES(?,?,?,?,?,?)", (ident, row["scan_id"], planned, quantity, state, now))
        db.audit(c, owner, owner, ident, "intake recorded", {"previous": previous["status"], "new": state, "actual": quantity}, now)
        return db.view(db.occurrence(c, owner, ident), now)


@router.post("/doses/{ident}/confirm-taken")
def confirm(ident: str, body: Quantity, owner=Depends(patient)):
    return record(ident, owner, body.quantity)


@router.post("/doses/{ident}/skip")
def skip(ident: str, owner=Depends(patient)):
    return record(ident, owner)


def progress(c, owner, now, days):
    day = db.zone_today(c, owner, now)
    rows = db.list_doses(c, owner, day - timedelta(days=days - 1), day, now)
    return db.history(rows, now, day)


@router.get("/adherence/history")
@router.get("/adherence/summary")
def adherence(days: int = Query(30, ge=1, le=90), owner=Depends(patient)):
    now = time.time()
    with store.db(True) as c:
        return progress(c, owner, now, days)


@router.post("/caregiver/invite")
def invite(owner=Depends(patient)):
    code = secrets.token_urlsafe(32)
    now = time.time()
    with store.db(True) as c:
        c.execute(
            """INSERT INTO rx_grants VALUES(?,?,?,NULL)
            ON CONFLICT(patient) DO UPDATE SET digest=excluded.digest,expires=excluded.expires,caregiver=NULL""",
            (owner, store.sha(code.encode()), now + 3600),
        )
        db.audit(c, owner, owner, owner, "caregiver invitation created", {}, now)
    return {"code": code}


@router.post("/caregiver/accept")
def accept(body: Invitation, owner=Depends(patient)):
    now = time.time()
    with store.db(True) as c:
        row = db.one(
            c, "SELECT * FROM rx_grants WHERE digest=? AND expires>? AND caregiver IS NULL AND patient<>?",
            (store.sha(body.code.encode()), now, owner), "Invitation unavailable",
        )
        c.execute("UPDATE rx_grants SET caregiver=? WHERE patient=?", (owner, row["patient"]))
        db.audit(c, row["patient"], owner, row["patient"], "caregiver access granted", {}, now)
    return {"ok": True}


@router.delete("/caregiver/access")
def revoke(owner=Depends(patient)):
    with store.db(True) as c:
        c.execute("DELETE FROM rx_grants WHERE patient=?", (owner,))
        db.audit(c, owner, owner, owner, "caregiver access revoked", {}, time.time())
    return {"ok": True}


@router.get("/caregiver/overview")
def caregiver(owner=Depends(patient)):
    now = time.time()
    with store.db(True) as c:
        rows = c.execute("SELECT patient FROM rx_grants WHERE caregiver=?", (owner,)).fetchall()
        result = []
        for row in rows:
            ident = row["patient"]
            day = db.zone_today(c, ident, now)
            result.append({
                "patient_id": ident, "plan": db.plan_view(db.active(c, ident)),
                "doses": db.list_doses(c, ident, day, day, now),
                "adherence": progress(c, ident, now, 30),
            })
        return result


@router.get("/reminders/preferences")
def reminder_preferences(owner=Depends(patient)):
    with store.db() as c:
        row = c.execute("SELECT enabled,lead FROM rx_reminder_preferences WHERE patient=?", (owner,)).fetchone()
    return {"enabled": bool(row["enabled"]) if row else False, "lead_minutes": row["lead"] if row else 15}


@router.post("/reminders/preferences")
def reminder_preferences_update(body: Preference, owner=Depends(patient)):
    with store.db(True) as c:
        c.execute(
            """INSERT INTO rx_reminder_preferences VALUES(?,?,?)
            ON CONFLICT(patient) DO UPDATE SET enabled=excluded.enabled, lead=excluded.lead""",
            (owner, int(body.enabled), body.lead_minutes),
        )
    return body


@router.get("/reminders/push")
def push_configuration(owner=Depends(patient)):
    if not push.subject():
        return {"public_key": None, "subscribed": False}
    with store.db(True) as c:
        row = c.execute("SELECT 1 FROM rx_push_subscriptions WHERE patient=?", (owner,)).fetchone()
        return {"public_key": push.public_key(c), "subscribed": bool(row)}


@router.post("/reminders/push")
def push_register(body: push.Subscription, owner=Depends(patient)):
    if not push.subject():
        raise HTTPException(503, "Browser push is not configured")
    with store.db(True) as c:
        c.execute("DELETE FROM rx_push_subscriptions WHERE endpoint=? OR patient=?", (body.endpoint, owner))
        c.execute("INSERT INTO rx_push_subscriptions VALUES(?,?,?,?)", (owner, body.endpoint, body.public_key, body.auth_secret))
    return {"ok": True}


@router.delete("/reminders/push")
def push_unregister(owner=Depends(patient)):
    with store.db(True) as c:
        c.execute("DELETE FROM rx_push_subscriptions WHERE patient=?", (owner,))
    return {"ok": True}


@router.post("/reminders/claim")
def reminders(owner=Depends(patient)):
    now = time.time()
    notices = {}
    with store.db(True) as c:
        pref = c.execute("SELECT lead FROM rx_reminder_preferences WHERE patient=? AND enabled=1", (owner,)).fetchone()
        if not pref or (push.subject() and c.execute(
            "SELECT 1 FROM rx_push_subscriptions WHERE patient=?", (owner,)
        ).fetchone()):
            return []
        for dose, phase in push.candidates(c, owner, pref["lead"], now):
            due = dose["due"]
            if c.execute("INSERT OR IGNORE INTO rx_reminder_claims VALUES(?,?)", (dose["id"], phase)).rowcount:
                notices[(due, phase)] = {"slot": dose["slot"], "due": due, "phase": phase}
    return list(notices.values())


@router.get("/audit/{ident}")
def audit(ident: str, owner=Depends(patient)):
    with store.db() as c:
        return [
            {**dict(row), "data": json.loads(row["data"])}
            for row in c.execute("SELECT * FROM rx_audit WHERE patient=? AND entity=? ORDER BY id", (owner, ident))
        ]


def install(app, staff):
    @router.get("/prescription-review")
    def review_queue(actor=Depends(staff)):
        rate("review:" + str(actor["_id"]), 120)
        with store.db(True) as c:
            db.purge_sources(c, time.time())
            rows = c.execute(
                """SELECT *, (SELECT COUNT(*) FROM rx_plans p WHERE p.prescription=rx_prescriptions.id) AS approved
                FROM rx_prescriptions WHERE clinic=? AND extraction IS NOT NULL
                ORDER BY created DESC LIMIT 50""", (actor["clinic"],)
            )
            return [preview(row) for row in rows]

    @router.get("/prescription-review/stats")
    def clinic_stats(actor=Depends(staff)):
        """Read-only safety overview for the pharmacist workspace."""
        rate("review:" + str(actor["_id"]), 120)
        clinic = actor["clinic"]
        now = time.time()
        since = now - 30 * 86400
        with store.db() as c:
            db.purge_sources(c, now)
            joined = "JOIN rx_occurrences o ON o.id=i.occurrence JOIN rx_plans p ON p.id=o.plan JOIN rx_prescriptions r ON r.id=p.prescription"
            prescriptions = c.execute("SELECT COUNT(*) FROM rx_prescriptions WHERE clinic=? AND extraction IS NOT NULL", (clinic,)).fetchone()[0]
            awaiting = c.execute(
                """SELECT COUNT(*) FROM rx_prescriptions WHERE clinic=? AND extraction IS NOT NULL
                AND NOT EXISTS (SELECT 1 FROM rx_plans p WHERE p.prescription=rx_prescriptions.id)""", (clinic,)
            ).fetchone()[0]
            plans = c.execute(
                "SELECT COUNT(*) FROM rx_plans p JOIN rx_prescriptions r ON r.id=p.prescription WHERE r.clinic=?", (clinic,)
            ).fetchone()[0]
            patients = c.execute(
                "SELECT COUNT(DISTINCT r.patient) FROM rx_plans p JOIN rx_prescriptions r ON r.id=p.prescription WHERE r.clinic=?", (clinic,)
            ).fetchone()[0]
            reported = c.execute(
                """SELECT COUNT(*) FROM rx_audit a JOIN rx_occurrences o ON o.id=a.entity
                JOIN rx_plans p ON p.id=o.plan JOIN rx_prescriptions r ON r.id=p.prescription
                WHERE a.event='scan reported for review' AND r.clinic=?""", (clinic,)
            ).fetchone()[0]
            outcomes = {row["status"]: row["n"] for row in c.execute(
                "SELECT i.status, COUNT(*) AS n FROM rx_intake i " + joined + " WHERE r.clinic=? GROUP BY i.status", (clinic,)
            )}
            activity = {}
            for key, sql in (
                ("received", "SELECT date(created,'unixepoch') AS d, COUNT(*) AS n FROM rx_prescriptions WHERE clinic=? AND created>? GROUP BY d"),
                ("confirmed", "SELECT date(i.confirmed,'unixepoch') AS d, COUNT(*) AS n FROM rx_intake i " + joined + " WHERE r.clinic=? AND i.confirmed>? GROUP BY d"),
                ("scans", "SELECT date(s.created,'unixepoch') AS d, COUNT(*) AS n FROM rx_scans s JOIN rx_occurrences o ON o.id=s.occurrence JOIN rx_plans p ON p.id=o.plan JOIN rx_prescriptions r ON r.id=p.prescription WHERE r.clinic=? AND s.created>? GROUP BY d"),
            ):
                for row in c.execute(sql, (clinic, since)):
                    activity.setdefault(row["d"], {"received": 0, "confirmed": 0, "scans": 0})[key] = row["n"]
            audit = [
                {**dict(row), "data": json.loads(row["data"])}
                for row in c.execute(
                    """SELECT a.id, a.patient, a.entity, a.event, a.data, a.created FROM rx_audit a
                    WHERE a.patient IN (SELECT patient FROM rx_prescriptions WHERE clinic=?) ORDER BY a.id DESC LIMIT 60""",
                    (clinic,),
                )
            ]
        return {
            "prescriptions": prescriptions, "awaiting_review": awaiting, "approved_plans": plans,
            "patients": patients, "reported_scans": reported, "outcomes": outcomes,
            "activity": dict(sorted(activity.items())), "audit": audit,
        }

    @router.get("/prescription-review/catalogue")
    def medicine_catalogue(actor=Depends(staff)):
        """Distinct medicines seen in reviewed or extracted prescriptions of this clinic."""
        rate("review:" + str(actor["_id"]), 120)
        entries = {}

        def add(med, source):
            name = (med.get("medicine_name_as_written") or med.get("generic_name") or "").strip()
            if not name:
                return
            key = name.casefold()
            row = entries.setdefault(key, {
                "name": name, "generic_name": med.get("generic_name"), "brand_name": med.get("brand_name"),
                "strength": med.get("strength"), "dosage_form": med.get("dosage_form"),
                "prescriptions": 0, "plans": 0,
            })
            row[source] += 1
            for field in ("generic_name", "brand_name", "strength", "dosage_form"):
                if med.get(field) and not row[field]:
                    row[field] = med.get(field)

        with store.db() as c:
            for row in c.execute(
                "SELECT extraction FROM rx_prescriptions WHERE clinic=? AND extraction IS NOT NULL", (actor["clinic"],)
            ):
                for med in (json.loads(row["extraction"]).get("medications") or []):
                    add(med, "prescriptions")
            for row in c.execute(
                "SELECT p.medications FROM rx_plans p JOIN rx_prescriptions r ON r.id=p.prescription WHERE r.clinic=?",
                (actor["clinic"],),
            ):
                for med in json.loads(row["medications"]):
                    add(med, "plans")
        return sorted(entries.values(), key=lambda item: item["name"].casefold())

    @router.get("/prescription-review/{ident}/patient")
    def patient_safety(ident: str, actor=Depends(staff)):
        """Read-only patient safety dossier for one prescription of this clinic."""
        rate("review:" + str(actor["_id"]), 120)
        now = time.time()
        with store.db(True) as c:
            db.purge_sources(c, now)
            row = prescription(c, ident, clinic=actor["clinic"])
            owner = row["patient"]
            plan = db.active(c, owner)
            day = db.zone_today(c, owner, now)
            history = [preview(item) for item in c.execute(
                "SELECT * FROM rx_prescriptions WHERE patient=? AND clinic=? ORDER BY created DESC LIMIT 20",
                (owner, actor["clinic"]),
            )]
            doses = db.list_doses(c, owner, day, day, now) if plan else []
            adherence = progress(c, owner, now, 30) if plan else None
        return {
            "patient_id": owner, "prescription_id": ident, "approved": bool(plan),
            "plan": db.plan_view(plan), "adherence": adherence,
            "today": {"day": day.isoformat(), "doses": doses}, "prescriptions": history,
        }

    @router.get("/prescription-review/{ident}/source")
    def original(ident: str, actor=Depends(staff)):
        rate("review:" + str(actor["_id"]), 120)
        with store.db(True) as c:
            db.purge_sources(c, time.time())
            row = prescription(c, ident, clinic=actor["clinic"])
            if row["source"] is None:
                raise HTTPException(410, "The original prescription has expired")
            raw = db.source_cipher().decrypt(row["source"])
        if row["source_type"] == "text":
            media = "text/plain"
        elif row["source_type"] == "pdf":
            media = "application/pdf"
        else:
            media = "image/jpeg" if raw.startswith(b"\xff\xd8") else "image/png"
        return Response(raw, media_type=media, headers={"Content-Disposition": "inline"})

    @router.get("/prescription-review/usage")
    def usage(actor=Depends(staff)):
        rate("review:" + str(actor["_id"]), 120)
        with store.db() as c:
            return [dict(row) for row in c.execute(
                """SELECT day,SUM(requests) AS requests,SUM(errors) AS fallback_operations
                FROM rx_provider_usage WHERE patient IN (SELECT patient FROM rx_prescriptions WHERE clinic=?)
                GROUP BY day ORDER BY day DESC LIMIT 30""", (actor["clinic"],)
            )]

    @router.get("/prescription-review/reports")
    def reports(actor=Depends(staff)):
        rate("review:" + str(actor["_id"]), 120)
        with store.db() as c:
            rows = c.execute(
                """SELECT a.entity,a.created,s.result,s.reading FROM rx_audit a
                JOIN rx_occurrences o ON o.id=a.entity JOIN rx_plans p ON p.id=o.plan
                JOIN rx_prescriptions r ON r.id=p.prescription JOIN rx_scans s ON s.id=json_extract(a.data,'$.scan_id')
                WHERE a.event='scan reported for review' AND r.clinic=? ORDER BY a.id DESC LIMIT 50""",
                (actor["clinic"],),
            )
            return [{**dict(row), "result": json.loads(row["result"]), "reading": json.loads(row["reading"])} for row in rows]

    @router.post("/plans/{ident}/approve")
    def approve(ident: str, body: Approval, actor=Depends(staff)):
        rate("review:" + str(actor["_id"]), 120)
        try:
            meds = review_plan(body)
        except ValueError as exc:
            raise HTTPException(422, str(exc)) from exc
        now = time.time()
        with store.db(True) as c:
            row = prescription(c, ident, clinic=actor["clinic"])
            if row["revision"] != body.revision or row["extraction"] is None:
                raise HTTPException(409, "Reload the prescription draft before approving")
            owner = row["patient"]
            prior = db.active(c, owner)
            version = prior["version"] + 1 if prior else 1
            if prior:
                c.execute("UPDATE rx_plans SET ends=? WHERE id=?", (now, prior["id"]))
                db.audit(c, owner, str(actor["_id"]), prior["id"], "plan superseded", {"version": prior["version"]}, now)
            new_id = db.uid()
            c.execute(
                "INSERT INTO rx_plans(id,patient,prescription,version,zone,medications,starts) VALUES(?,?,?,?,?,?,?)",
                (new_id, owner, ident, version, body.timezone, db.dump(meds), now),
            )
            c.execute("UPDATE rx_prescriptions SET revision=revision+1 WHERE id=?", (ident,))
            db.audit(c, owner, str(actor["_id"]), new_id, "plan approved", {"version": version, "prescription": ident}, now)
            return db.plan_view(db.active(c, owner))

    app.include_router(router)
    push.startup(app)

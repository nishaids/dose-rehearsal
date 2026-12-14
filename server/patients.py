"""Privacy-preserving patient identity for the fictional counter.

Only a short label and salted keyed hashes are stored. A release needs both the
full name and the second identifier. Raw identifiers are never returned.
"""

import hashlib
import secrets
import time
import uuid

DEMO = ("Meena Ramesh", "VIT-2041-778", "hospital number")


def norm(value):
    return " ".join(str(value).casefold().split())


def digest(value, salt, field=b'name'):
    from . import identity, store
    text = norm(value)
    if not text:
        raise ValueError("An identifier is empty")
    raw = hashlib.scrypt(text.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1)
    return identity.keyed(identity.load(store.HOME), raw.hex(), field)


def make_label(name):
    parts = name.split()
    if len(parts) < 2:
        return (parts[0][:2] if parts else "?") + "."
    return parts[0] + " " + parts[-1][0] + "."


def rows(c, clinic):
    return c.execute(
        "select * from patients where clinic=? order by label", (clinic,)
    ).fetchall()


def add(c, clinic, name, second, kind="hospital number"):
    if not norm(name) or not norm(second) or not norm(kind):
        raise ValueError("Two identifiers and their kind are required")
    for row in rows(c, clinic):
        if secrets.compare_digest(digest(name, row["salt"]), row["name_hash"]):
            raise ValueError("Duplicate patient name in this clinic")
    salt = secrets.token_hex(16)
    patient = dict(
        id=str(uuid.uuid4()),
        clinic=clinic,
        label=make_label(name),
        second_kind=norm(kind),
        salt=salt,
        name_hash=digest(name, salt),
        second_hash=digest(second, salt, b"second"),
        created=time.time(),
    )
    c.execute(
        "insert into patients values(:id,:clinic,:label,:second_kind,:salt,:name_hash,:second_hash,:created)",
        patient,
    )
    return patient["id"]


def ensure(c, clinic, name, second, kind):
    """Return the existing exact patient or add one, so upgrades stay stable."""
    for row in rows(c, clinic):
        try:
            same = secrets.compare_digest(
                digest(second, row["salt"], b"second"), row["second_hash"]
            ) and secrets.compare_digest(digest(name, row["salt"]), row["name_hash"])
        except ValueError:
            same = False
        if same:
            return row["id"]
    return add(c, clinic, name, second, kind)


def matches(row, name, second):
    try:
        return secrets.compare_digest(
            digest(name, row["salt"]), row["name_hash"]
        ) and secrets.compare_digest(digest(second, row["salt"], b"second"), row["second_hash"])
    except (ValueError, TypeError):
        return False


def identify(c, clinic, name, second):
    return next((row for row in rows(c, clinic) if matches(row, name, second)), None)


def duplicates(c, clinic, name, second, exclude=None):
    """Rows that share one identifier but not both. Both matches must agree."""
    out = []
    for row in rows(c, clinic):
        if row["id"] == exclude:
            continue
        try:
            same_name = secrets.compare_digest(
                digest(name, row["salt"]), row["name_hash"]
            )
            same_second = secrets.compare_digest(
                digest(second, row["salt"], b"second"), row["second_hash"]
            )
        except (ValueError, TypeError):
            continue
        if same_name or same_second:
            out.append(
                {
                    "label": row["label"],
                    "reason": "same name, different second identifier"
                    if same_name
                    else "second identifier already belongs to another name",
                }
            )
    return out


def for_case(c, cid):
    return c.execute(
        "select patients.* from cases join patients on patients.id=cases.patient_id where cases.id=? and cases.clinic=patients.clinic",
        (cid,),
    ).fetchone()


def bind(c, cid, patient_id, clinic):
    row = c.execute("select clinic from patients where id=?", (patient_id,)).fetchone()
    if not row or row["clinic"] != clinic:
        raise ValueError("Patient is outside this clinic")
    if not c.execute("update cases set patient_id=?,version=version+1,review=NULL where id=? and clinic=? and not exists(select 1 from revisions where case_id=?)", (patient_id, cid, clinic, cid)).rowcount:
        raise ValueError("Unknown case")
    return patient_id


def check_package(c, cid, plan):
    """Reject a signed package that carries another patient or no binding."""
    row = c.execute("select patient_id from cases where id=?", (cid,)).fetchone()
    bound = row["patient_id"] if row else None
    if not bound or plan.get("patient") != bound:
        raise ValueError("Package belongs to another patient")
    return bound

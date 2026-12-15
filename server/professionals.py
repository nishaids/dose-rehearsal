"""Fictional staff registry. No endpoint or migration can issue real credentials."""

import json
import secrets
import time
import uuid
from typing import Literal

from fastapi import HTTPException
from pydantic import Field
from . import store as s
from .domain import Strict


def bootstrap(c):
    """Provision the fictional roster once. Never infer credentials for other users."""
    if c.execute("SELECT 1 FROM professionals LIMIT 1").fetchone():
        return
    if not c.execute(
        "SELECT 1 FROM users WHERE name='pharmacist' AND role='staff' AND clinic='counter'"
    ).fetchone():
        return
    credentials = {}
    for account, role in (("registrar", "registry"), ("checker", "staff")):
        if c.execute("SELECT 1 FROM users WHERE name=?", (account,)).fetchone():
            raise RuntimeError(
                "Conflicting demonstration account. Manual migration required."
            )
        token = secrets.token_urlsafe(18)
        salt = secrets.token_hex(16)
        c.execute(
            "INSERT INTO users VALUES(?,?,?,?,?)",
            (account, role, "counter", salt, s.passwd(token, salt)),
        )
        credentials[account] = token
    # Simulated organizational membership is explicitly limited to the fictional counter.
    for account in ("checker", "pharmacist"):
        c.execute(
            "INSERT INTO professionals VALUES(?,?,?,'both','simulation','registrar',?,1)",
            (account, str(uuid.uuid4()), "counter", int(time.time()) + 30 * 86400),
        )
    path = s.HOME / "roster-logins.json"
    with path.open("xb") as f:
        f.write(s.canon(credentials))


def authorize(c, account, clinic, action):
    row = c.execute(
        """SELECT p.* FROM professionals p
        JOIN users member ON member.name=p.account AND member.clinic=p.clinic AND member.role='staff'
        JOIN users verifier ON verifier.name=p.verified_by AND verifier.clinic=p.clinic AND verifier.role='registry'
        WHERE p.account=? AND p.clinic=? AND p.state='simulation' AND p.valid_until>?
        AND p.scope IN ('both',?) AND p.verified_by<>p.account""",
        (account, clinic, int(time.time()), action),
    ).fetchone()
    if not row:
        raise HTTPException(
            403,
            "Current fictional roster authorization required. Contact the registry administrator.",
        )
    return dict(row)


def seal_subject(c, case, account):
    from .product import checked
    from .documents import current
    from .store import canon, sha
    document = current(c,case["id"])
    if document and (document["patient"] != case["patient_id"] or
                     document["scan"]["text"] != json.loads(case["draft"])["doctor"]):
        raise HTTPException(409,"Verify the source document for this patient again")
    return {
        **({"document":sha(canon(document))} if document else {}),
        "product": checked(c, case),
        "reviewer": authorize(c, account, case["clinic"], "review"),
        "patient": case["patient_id"],
        "case": case["id"],
        "mode": "fictional",
    }


def roster(c, u):
    if u["role"] not in ("staff", "registry"):
        raise HTTPException(403, "Registry access required")
    return [
        dict(r)
        for r in c.execute(
            """SELECT p.*, p.valid_until<=? AS expired FROM professionals p
        JOIN users a ON a.name=p.account AND a.clinic=p.clinic AND a.role='staff'
        WHERE p.clinic=? ORDER BY p.account""",
            (int(time.time()), u["clinic"]),
        )
    ]


class Decision(Strict):
    generation: int = Field(strict=True, ge=1)
    action: Literal["verify_simulation", "suspend", "revoke"]
    scope: Literal["review", "issue", "both"]
    days: int = Field(strict=True, ge=1, le=90)
    reason: str = Field(min_length=20, max_length=300)


def decide(c, u, account, p):
    if account == u["name"] or u["role"] != "registry":
        raise HTTPException(403, "Independent registry administrator required")
    target = next((r for r in roster(c, u) if r["account"] == account), None)
    if not target:
        raise HTTPException(404, "Member unavailable")
    if target["state"] == "revoked" or p.generation != target["generation"]:
        raise HTTPException(409, "Membership revoked or changed. Reload the roster.")
    state = {
        "verify_simulation": "simulation",
        "suspend": "suspended",
        "revoke": "revoked",
    }[p.action]
    expiry = int(time.time()) + p.days * 86400 if state == "simulation" else 0
    c.execute(
        """UPDATE professionals SET scope=?,state=?,verified_by=?,valid_until=?,generation=generation+1
                 WHERE account=? AND clinic=?""",
        (p.scope, state, u["name"], expiry, account, u["clinic"]),
    )
    c.execute("DELETE FROM sessions WHERE user=?", (account,))
    c.execute(
        """UPDATE cases SET review=NULL,version=version+1
                 WHERE clinic=? AND json_extract(review,'$.by')=?""",
        (u["clinic"], account),
    )
    audit_case = c.execute(
        "SELECT id FROM cases WHERE clinic=? ORDER BY created LIMIT 1", (u["clinic"],)
    ).fetchone()
    s.audit(
        c,
        audit_case[0],
        u["name"],
        "roster decision",
        {
            "subject": target["subject"],
            "account": account,
            "state": state,
            "scope": p.scope,
            "expiry": expiry,
            "generation": p.generation + 1,
            "reason": p.reason,
        },
    )
    return {"state": state, "simulationOnly": True}

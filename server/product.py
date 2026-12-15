"""Closed synthetic product catalogue. No real barcode lookup or visual identification."""

import json
from fastapi import HTTPException
from pydantic import Field
from . import store as s, pack_capture
from .domain import Draft, Strict, identity_check


class Observation(Strict):
    version: int = Field(strict=True, ge=1)
    code: str = Field(min_length=1, max_length=48)


def catalogue():
    data = json.loads((s.FIX / "transitions.json").read_bytes())
    (expected,) = [
        x["product"]
        for x in data["current"]["medications"]
        if x["product"]["identifier"] == "SIM-B"
    ]
    (old,) = [
        x["product"]
        for x in data["previous"]["medications"]
        if x["product"]["identifier"] == "SIM-A"
    ]
    return expected, {
        "SIM-A": old,
        "SIM-B": expected,
        "SIM-B-2": dict(expected, strength="2", identifier="SIM-B-2"),
        "SIM-B-XR": dict(
            expected, formulation="extended release tablet", identifier="SIM-B-XR"
        ),
    }


def compare(row, code):
    expected, products = catalogue()
    d = Draft.model_validate_json(row["draft"])
    result = identity_check(expected, products.get(code))
    if d.pack != "new" or not row["patient_id"]:
        result.update(
            quarantine=True, reason="Check the patient and replacement mapping"
        )
    return dict(
        code=code if code in products else None,
        expected=expected,
        observed=products.get(code),
        comparison=result,
        context=s.sha(
            s.canon(
                [
                    row["id"],
                    row["patient_id"],
                    row["clinic"],
                    d.pack,
                    d.doctor,
                    d.pharmacist,
                    d.clarification,
                    d.clarified_by,
                ]
            )
        ),
    )


def current(c, row):
    event = c.execute(
        "SELECT * FROM audit WHERE case_id=? AND event='product checked' ORDER BY id DESC LIMIT 1",
        (row["id"],),
    ).fetchone()
    if not event:
        return None
    try:
        stored = json.loads(event["data"])
        expected = compare(row, stored["code"])
        if "views" in stored:
            end = Draft.model_validate_json(row["draft"]).end
            expected = pack_capture.assess(expected, stored["views"], end)
        elif pack_capture.required(c, row["id"]):
            return None
        if stored != expected:
            return None
    except (KeyError, TypeError, ValueError):
        return None
    return dict(**stored, event=event["id"], actor=event["actor"], at=event["at"])


def checked(c, row):
    result = current(c, row)
    if not result or result["comparison"]["quarantine"]:
        raise HTTPException(
            422, "Check the fictional pack. Quarantined or missing product."
        )
    return result


def require_release(c, row, plan):
    product = checked(c, row)
    approval = c.execute(
        "SELECT data FROM audit WHERE case_id=? AND event='approve' AND json_extract(data,'$.revision')=? ORDER BY id DESC LIMIT 1",
        (row["id"], plan["revision"]),
    ).fetchone()
    try:
        data = json.loads(approval["data"])
        digest = s.sha(s.canon([data["issuerAuthorization"], data["review"]]))
        if (
            digest == plan.get("authorizationSha256")
            and data["review"]["authorization"]["product"] == product
        ):
            return
    except (KeyError, TypeError, ValueError):
        pass
    raise HTTPException(409, "Pack check changed. Review and issue a new revision.")

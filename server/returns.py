"""Verify signed offline returns against in-person enrollment and the precise v1 revision."""

import base64
import json
import time
import uuid
from typing import Literal
from cryptography.exceptions import InvalidSignature, UnsupportedAlgorithm
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi import HTTPException
from pydantic import Field, ValidationError
from .domain import Strict
from . import patients
from .bundle import verified_plan
from . import store as s


class Envelope(Strict):
    publicKey: str = Field(max_length=160)
    payload: str = Field(max_length=48000)
    signature: str = Field(max_length=128)


class Enrollment(Strict):
    proof: Envelope
    fingerprint: str = Field(pattern="^[0-9a-f]{64}$")


class Event(Strict):
    format: Literal["dose-return-v1"]
    type: Literal["receipt", "practice"]
    caseId: uuid.UUID
    revision: int = Field(strict=True, ge=1, le=2147483647)
    manifest: str = Field(pattern="^[0-9a-f]{64}$")
    status: Literal["active", "withdrawn"]
    summary: dict | None = None


def unique_pairs(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError("Duplicate fields")
    return obj


def verify(c, cid, proof):
    try:
        raw, signature, body = [
            base64.b64decode(v, validate=True)
            for v in (proof.publicKey, proof.signature, proof.payload)
        ]
        key = serialization.load_der_public_key(raw)
        if not isinstance(key, ec.EllipticCurvePublicKey) or not isinstance(
            key.curve, ec.SECP256R1
        ):
            raise ValueError()
        if (
            key.public_bytes(
                serialization.Encoding.DER,
                serialization.PublicFormat.SubjectPublicKeyInfo,
            )
            != raw
        ):
            raise ValueError()
        key.verify(signature, body, ec.ECDSA(hashes.SHA256()))
        event = Event.model_validate(
            json.loads(body.decode("utf8"), object_pairs_hook=unique_pairs)
        )
    except (ValueError, UnsupportedAlgorithm, InvalidSignature, RecursionError) as exc:
        raise HTTPException(422, "Invalid signed return") from exc
    if str(event.caseId) != cid or (event.type == "practice") != (
        event.summary is not None
    ):
        raise HTTPException(422, "Unexpected case or return type")
    row = c.execute(
        "SELECT * FROM revisions WHERE case_id=? ORDER BY rev DESC LIMIT 1",
        (cid,),
    ).fetchone()
    if (
        not row
        or row["rev"] != event.revision
        or s.sha(row["manifest"]) != event.manifest
        or verified_plan(c,row)["status"] != event.status
    ):
        raise HTTPException(
            409,
            "Return does not match the latest signed revision. Follow up in person.",
        )
    if event.type == "practice" and event.status != "active":
        raise HTTPException(422, "No practice on withdrawn revisions")
    plan = json.loads(row["manifest"])
    try:
        patients.check_package(c, cid, plan)
    except ValueError as exc:
        raise HTTPException(
            409, str(exc) + ". Do not install this package on the phone."
        ) from exc
    return event, s.sha(raw)


def enroll(c, cid, user, p):
    event, fingerprint = verify(c, cid, p.proof)
    if event.type != "receipt" or fingerprint != p.fingerprint:
        raise HTTPException(
            422,
            "Check the full fingerprint on the phone and select its installation receipt.",
        )
    if c.execute(
        "SELECT 1 FROM devices WHERE fingerprint=? OR (case_id=? AND revoked_at IS NULL)",
        (fingerprint, cid),
    ).fetchone():
        raise HTTPException(409, "Device unavailable or case already paired")
    patient = patients.for_case(c, cid)
    if not patient:
        raise HTTPException(409, "Bind the patient before pairing a phone")
    c.execute(
        "INSERT INTO devices(fingerprint,case_id,patient_id,enrolled_by,enrolled_at,revoked_at) VALUES(?,?,?,?,?,NULL)",
        (fingerprint, cid, patient["id"], user, time.time()),
    )
    s.audit(
        c,
        cid,
        user,
        "device enrolled",
        {"fingerprint": fingerprint, "patient": patient["label"]},
    )
    return {"enrolled": True, "patient": patient["label"]}


def revoke(c, cid, user, fingerprint):
    if not c.execute(
        "UPDATE devices SET revoked_at=? WHERE fingerprint=? AND case_id=? AND revoked_at IS NULL",
        (time.time(), fingerprint, cid),
    ).rowcount:
        raise HTTPException(404, "Unknown active device")
    s.audit(c, cid, user, "device revoked", {"fingerprint": fingerprint})
    return {"revoked": True}


def accept(c, cid, user, proof, save, model):
    event, fingerprint = verify(c, cid, proof)
    if not c.execute(
        "SELECT 1 FROM devices WHERE fingerprint=? AND case_id=? AND revoked_at IS NULL",
        (fingerprint, cid),
    ).fetchone():
        raise HTTPException(403, "Device not enrolled or revoked")
    response = {}
    if event.type == "practice":
        try:
            summary = model.model_validate(event.summary)
        except ValidationError as exc:
            raise HTTPException(422, "Invalid practice contents") from exc
        if str(summary.caseId) != cid or summary.revision != event.revision:
            raise HTTPException(422, "Mismatched practice subject or revision")
        event_id = str(summary.id)
        response = save(c, summary, user)
    else:
        event_id = s.sha(s.canon(["receipt", cid, event.revision, fingerprint]))
    prior = c.execute(
        "SELECT fingerprint,envelope FROM device_returns WHERE event_id=?", (event_id,)
    ).fetchone()
    if prior:
        if (
            prior["fingerprint"] != fingerprint
            or json.loads(prior["envelope"])["payload"] != proof.payload
        ):
            raise HTTPException(409, "Conflicting signed event")
        return {**response, "duplicate": True, "verified": True}
    if response.get("duplicate"):
        raise HTTPException(409, "Existing unsigned session cannot be promoted")
    c.execute(
        "INSERT INTO device_returns VALUES(?,?,?,?,?,?,?)",
        (
            event_id,
            cid,
            event.revision,
            event.type,
            fingerprint,
            proof.model_dump_json(),
            time.time(),
        ),
    )
    s.audit(
        c,
        cid,
        user,
        "signed " + event.type,
        {"event": event_id, "revision": event.revision},
    )
    return {**response, "verified": True, "duplicate": False}


def status(c, cid):
    row = c.execute(
        "SELECT fingerprint FROM devices WHERE case_id=? AND revoked_at IS NULL", (cid,)
    ).fetchone()
    fingerprint = row[0] if row else None
    latest = c.execute(
        "SELECT rev,manifest FROM revisions WHERE case_id=? ORDER BY rev DESC LIMIT 1",
        (cid,),
    ).fetchone()
    receipt = (
        c.execute(
            "SELECT rev,received_at FROM device_returns WHERE case_id=? AND fingerprint=? AND kind='receipt' ORDER BY received_at DESC LIMIT 1",
            (cid, fingerprint),
        ).fetchone()
        if fingerprint
        else None
    )
    current = bool(receipt and latest and receipt["rev"] == latest["rev"])
    return {
        "fingerprint": fingerprint,
        "revision": latest["rev"] if latest else None,
        "status": json.loads(latest["manifest"])["status"] if latest else None,
        "acknowledged": current,
        "receivedAt": receipt["received_at"] if receipt else None,
        "receiptRevision": receipt["rev"] if receipt else None,
        "staleReceipt": bool(receipt and latest and receipt["rev"] != latest["rev"]),
    }

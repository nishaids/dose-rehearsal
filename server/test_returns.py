import base64
import json
import sqlite3
import uuid
from datetime import date
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
import pytest
from scripts.walking import fixture_bundle
from . import store as s
from .test_acceptance import env


def encode(b):
    return base64.b64encode(b).decode()


def sign(key, plan, summary=None, **changes):
    body = dict(
        format="dose-return-v1",
        caseId=plan["caseId"],
        revision=plan["revision"],
        status=plan["status"],
        manifest=s.sha(s.canon(plan)),
        type="receipt",
    )
    if summary is not None:
        body.update(summary=summary, type="practice")
    body.update(changes)
    raw = s.canon(body)
    return dict(
        payload=encode(raw),
        signature=encode(key.sign(raw, ec.ECDSA(hashes.SHA256()))),
        publicKey=encode(pub(key)),
    )


def pub(key):
    return key.public_key().public_bytes(
        serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo
    )


def sample():
    return dict(
        id=str(uuid.uuid4()),
        caseId=s.CASE,
        revision=1,
        practiceDate=str(date.today()),
        role="patient",
        attempts=[
            dict(choice="both", amount=1, time="evening"),
            dict(choice="new", amount=1, time="evening"),
        ],
        help=[],
    )


@pytest.fixture
def paired(env, tmp_path):
    c, u = env
    p = fixture_bundle(tmp_path / "one.dose")
    k = ec.generate_private_key(ec.SECP256R1())
    receipt = sign(k, p)
    assert c.post(u + "/signed-return", json=receipt).status_code == 403
    assert (
        c.post(
            u + "/device", json=dict(proof=receipt, fingerprint="0" * 64)
        ).status_code
        == 422
    )
    c.post(
        u + "/device", json=dict(proof=receipt, fingerprint=s.sha(pub(k)))
    ).raise_for_status()
    assert not c.get(u + "/device").json()["acknowledged"]
    return c, u, p, k


def test_signed_session(paired):
    c, u, plan, key = paired
    summary = sample()
    r = c.post(u + "/signed-return", json=sign(key, plan, summary)).json()
    assert r == dict(scores=[["extra_old_pack"], []], duplicate=False, verified=True)
    assert c.post(u + "/signed-return", json=sign(key, plan, summary)).json()[
        "duplicate"
    ]
    summary["attempts"] = []
    assert (
        c.post(u + "/signed-return", json=sign(key, plan, summary)).status_code == 409
    )
    impact = c.get(u + "/impact").json()
    assert impact["signedDeviceSessions"] == len(impact["sessions"]) == 1
    assert not c.get(u + "/device").json()["acknowledged"]


def test_unsigned_cannot_be_promoted(paired):
    c, u, p, k = paired
    summary = sample()
    assert not c.post("/api/results", json=summary).json()["verified"]
    assert c.post(u + "/signed-return", json=sign(k, p, summary)).status_code == 409
    assert c.get(u + "/impact").json()["signedDeviceSessions"] == 0


def test_stale_withdrawal_and_revocation(paired):
    c, u, p, k = paired
    receipt = sign(k, p)
    c.post(u + "/signed-return", json=receipt).raise_for_status()
    assert c.get(u + "/device").json()["acknowledged"]
    off = c.post(u + "/withdraw", json={"version": c.get(u).json()["version"]}).json()
    assert not c.get(u + "/device").json()["acknowledged"]
    assert c.post(u + "/signed-return", json=receipt).status_code == 409
    assert c.post(u + "/signed-return", json=sign(k, off, sample())).status_code == 422
    c.post(u + "/signed-return", json=sign(k, off)).raise_for_status()
    assert c.get(u + "/device").json()["acknowledged"]
    c.delete(u + "/device/" + s.sha(pub(k))).raise_for_status()
    assert c.post(u + "/signed-return", json=sign(k, off)).status_code == 403
    assert not c.get(u + "/device").json()["acknowledged"]
    assert (
        c.post(
            u + "/device", json={"proof": sign(k, off), "fingerprint": s.sha(pub(k))}
        ).status_code
        == 409
    )


def test_untrusted_returns(paired):
    c, u, p, k = paired
    data = sample()
    other = ec.generate_private_key(ec.SECP256R1())
    first = sign(k, p, data)
    for proof in [
        sign(k, p, manifest="0" * 64),
        sign(k, p, revision=2),
        sign(k, p, caseId=str(uuid.uuid4())),
        sign(k, p, {**data, "revision": 2}),
        sign(k, p, {**data, "caseId": str(uuid.uuid4())}),
        sign(k, p, {**data, "role": "caregiver", "consent": False}),
        sign(other, p, data),
        {**first, "signature": "bad!"},
        {**first, "publicKey": encode(pub(other))},
        {**first, "payload": sign(k, p)["payload"]},
        sign(k, p, unexpected=True),
    ]:
        assert c.post(u + "/signed-return", json=proof).status_code in (403, 409, 422)
    assert c.get(u + "/impact").json()["sessions"] == []
    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    c.post(
        "/api/login", json={"name": "second", "password": creds["second"]}
    ).raise_for_status()
    assert c.get(u + "/device").status_code == 404
    assert c.post(u + "/signed-return", json=first).status_code == 404


def test_auth_limits_and_redaction(env):
    c, u = env
    rejected = "private-marker" * 24
    r = c.post("/api/login", json=dict(name="pharmacist", password=rejected))
    assert r.status_code == 422 and rejected not in r.text
    for _ in range(5):
        assert (
            c.post(
                "/api/login", json=dict(name="pharmacist", password="wrong")
            ).status_code
            == 401
        )
    assert (
        c.post("/api/login", json=dict(name="pharmacist", password="wrong")).status_code
        == 429
    )
    with s.db(True) as db:
        db.execute("update access_limits set expires=0")
    assert (
        c.post("/api/login", json=dict(name="pharmacist", password="wrong")).status_code
        == 401
    )


def test_migrate_v2_without_rewriting(tmp_path, monkeypatch):
    monkeypatch.setattr(s, "HOME", tmp_path)
    key = ec.generate_private_key(ec.SECP256R1())
    sig = key.sign(b"unchanged",ec.ECDSA(hashes.SHA256()))
    (tmp_path/"issuer.pem").write_bytes(key.private_bytes(
        serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption()))
    with s.db(True) as db:
        db.executescript((s.ROOT / "server/001.sql").read_text())
        db.execute("insert into users values('fixture','staff','a','x','x')")
        db.execute("insert into cases values('c','a',9,'snapshot',NULL,1)")
        db.execute(
            "insert into revisions values('c',1,?,?,'original','fixture',1)",
            (b"unchanged", sig),
        )
    s.setup()
    s.setup()
    with s.db() as db:
        assert db.execute("pragma user_version").fetchone()[0] == 7
        assert db.execute("select patient_id from cases").fetchone()[0] is None
        assert tuple(
            db.execute("select manifest,signature,snapshot from revisions").fetchone()
        ) == (b"unchanged", sig, "original")
        assert not db.execute("pragma foreign_key_check").fetchall()
        db.execute("pragma user_version=99")
    with pytest.raises(RuntimeError):
        s.setup()

import json
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import date

import pytest
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec

from scripts.walking import fixture_bundle
from . import patients, store as s
from .test_acceptance import env
from .test_returns import encode, pub, sign


def released(c, u, tmp_path):
    fixture_bundle(tmp_path / "one.dose")
    state = c.get(u).json()
    body = {
        "version": state["version"],
        "patient": state["patient"]["id"],
        "name": patients.DEMO[0],
        "second": patients.DEMO[1],
        "confirmed": True,
    }
    return state, body


def test_two_identifiers_before_release(env, tmp_path):
    c, u = env
    state, body = released(c, u, tmp_path)
    assert state["patient"]["label"] == "Meena R."
    assert state["patient"]["secondKind"] == "hospital number"
    assert state["patient"]["handoff"] is None

    assert c.post(u + "/release", json={**body, "confirmed": False}).status_code == 422
    assert (
        c.post(u + "/release", json={**body, "name": "Meena Ramesh Kumar"}).status_code
        == 422
    )
    assert (
        c.post(u + "/release", json={**body, "second": "VIT-2041-779"}).status_code
        == 422
    )
    assert (
        c.post(u + "/release", json={**body, "name": "", "second": ""}).status_code
        == 422
    )

    r = c.post(u + "/release", json=body)
    assert r.status_code == 200, r.text
    out = r.json()
    assert out["released"] and not out["duplicate"]
    assert out["handoff"]["revision"] == 1
    assert out["handoff"]["manifest"] == json.loads(out["handoff"]["patient"])["manifest"]
    assert json.loads(out["handoff"]["patient"])["identifiers"] == [
        "full name",
        "hospital number",
    ]

    again = c.post(u + "/release", json=body).json()
    assert again["duplicate"] and again["handoff"]["id"] == out["handoff"]["id"]
    with s.db() as db:
        assert db.execute("select count(*) from handoffs").fetchone()[0] == 1
        events = [
            x[0]
            for x in db.execute(
                "select event from audit where case_id=? order by id", (s.CASE,)
            )
        ]
    assert events.count("release authorized") == 2


def test_stale_selection_and_version_are_rejected(env, tmp_path):
    c, u = env
    state, body = released(c, u, tmp_path)
    assert (
        c.post(u + "/release", json={**body, "patient": str(uuid.uuid4())}).status_code
        == 409
    )
    assert (
        c.post(u + "/release", json={**body, "version": state["version"] - 1}).status_code
        == 409
    )
    assert c.get(u).json()["patient"]["handoff"] is None


def test_release_needs_an_active_reviewed_plan_and_a_role(env, tmp_path):
    c, u = env
    state = c.get(u).json()
    body = {
        "version": state["version"],
        "patient": state["patient"]["id"],
        "name": patients.DEMO[0],
        "second": patients.DEMO[1],
        "confirmed": True,
    }
    assert c.post(u + "/release", json=body).status_code == 422

    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    c.post("/api/login", json={"name": "presenter", "password": creds["presenter"]})
    assert c.post(u + "/release", json=body).status_code == 403
    c.post("/api/login", json={"name": "second", "password": creds["second"]})
    assert c.post(u + "/release", json=body).status_code == 404
    c.post("/api/login", json={"name": "pharmacist", "password": creds["pharmacist"]})

    fixture_bundle(tmp_path / "one.dose")
    body["version"] = c.get(u).json()["version"]
    assert c.post(u + "/withdraw", json={"version": body["version"]}).status_code == 200
    body["version"] = c.get(u).json()["version"]
    r = c.post(u + "/release", json=body)
    assert r.status_code == 422 and "active" in r.text


def test_duplicate_identity_is_detected(env, tmp_path):
    c, u = env
    state, body = released(c, u, tmp_path)
    other = patients.DEMO[1][:-1] + "9"
    check = c.post("/api/patients/check", json={"name": patients.DEMO[0], "second": other})
    assert check.json()["duplicates"][0]["reason"].startswith("same name")
    assert (
        c.post("/api/patients/check", json={"name": "Ravi Kumar", "second": patients.DEMO[1]})
        .json()["duplicates"][0]["reason"]
        .startswith("second identifier")
    )

    with s.db(True) as db:
        assert (
            db.execute("select count(*) from patients where clinic='counter'").fetchone()[0]
            == 1
        )
        with pytest.raises(ValueError):
            patients.add(db, "counter", patients.DEMO[0], other)
        patients.add(db, "counter", "Ravi Kumar", patients.DEMO[1])

    blocked = c.post(u + "/release", json=body)
    assert blocked.status_code == 409 and "Ravi K." in blocked.text
    with s.db() as db:
        assert patients.identify(db, "annex", *patients.DEMO[:2])["clinic"] == "annex"
        with pytest.raises(ValueError):
            patients.bind(db, s.CASE, patients.identify(db, "annex", *patients.DEMO[:2])["id"], "counter")


def test_wrong_patient_package_is_rejected(env, tmp_path):
    c, u = env
    state, body = released(c, u, tmp_path)
    plan = json.loads(
        json.dumps(
            {
                "patient": state["patient"]["id"],
                "caseId": s.CASE,
            }
        )
    )
    with s.db() as db:
        assert patients.check_package(db, s.CASE, plan) == state["patient"]["id"]
        with pytest.raises(ValueError):
            patients.check_package(db, s.CASE, {"patient": str(uuid.uuid4())})
        with pytest.raises(ValueError):
            patients.check_package(db, s.CASE, {})

        other_case = str(uuid.uuid4())
        pid = patients.add(db, "counter", "Ravi Kumar", "VIT-2041-999")
        draft = db.execute("select draft from cases where id=?", (s.CASE,)).fetchone()[0]
        db.execute(
            "insert into cases(id,clinic,version,draft,review,created,patient_id) values(?,?,1,?,NULL,?,?)",
            (other_case, "counter", draft, 1, pid),
        )
        forged = {
            "schema": 1,
            "issuer": "tech-phantoms-demo",
            "caseId": other_case,
            "patient": state["patient"]["id"],
            "revision": 1,
            "status": "active",
            "zone": "Asia/Kolkata",
            "clock": None,
            "pack": "new",
            "amount": 1,
            "time": "evening",
            "food": "after",
            "start": None,
            "end": None,
            "media": {},
            "packs": {"old": "stopped", "new": "current"},
            "audioSha256": None,
        }
        manifest = s.canon(forged)
        db.execute(
            "insert into revisions values(?,?,?,?,?,?,?)",
            (other_case, 1, manifest, b"forged", draft, "fixture", 1),
        )
    event = dict(
        format="dose-return-v1",
        caseId=other_case,
        revision=1,
        status="active",
        manifest=s.sha(manifest),
        type="receipt",
    )
    raw = s.canon(event)
    proof = {
        "payload": encode(raw),
        "signature": encode(s.key().sign(raw, ec.ECDSA(hashes.SHA256()))),
        "publicKey": encode(pub(s.key())),
    }
    blocked = c.post("/api/cases/" + other_case + "/signed-return", json=proof)
    assert blocked.status_code == 409 and "another patient" in blocked.text


def test_handoff_is_frozen_and_goes_stale(env, tmp_path):
    c, u = env
    state, body = released(c, u, tmp_path)
    handoff = c.post(u + "/release", json=body).json()["handoff"]
    snapshot = json.loads(handoff["patient"])
    assert snapshot["patientLabel"] == "Meena R." and snapshot["revision"] == 1
    assert snapshot["clinic"] == "counter"

    assert c.get(u).json()["patient"]["handoff"]["stale"] is False
    # A second issued revision makes the earlier frozen handoff stale.
    fixture_bundle(tmp_path / "two.dose")

    view = c.get(u).json()["patient"]
    assert view["revision"] == 2
    assert view["handoff"]["id"] == handoff["id"] and view["handoff"]["stale"] is True
    second = c.post(
        u + "/release", json={**body, "version": c.get(u).json()["version"]}
    ).json()["handoff"]
    assert second["revision"] == 2 and second["id"] != handoff["id"]
    with s.db() as db:
        frozen = db.execute(
            "select manifest from handoffs where id=?", (handoff["id"],)
        ).fetchone()[0]
        original = db.execute(
            "select manifest from revisions where case_id=? and rev=1", (s.CASE,)
        ).fetchone()[0]
    assert frozen == s.sha(original)


def test_device_is_bound_to_the_patient(env, tmp_path):
    c, u = env
    state, body = released(c, u, tmp_path)
    with s.db() as db:
        plan = json.loads(
            db.execute(
                "select manifest from revisions where case_id=? and rev=1", (s.CASE,)
            ).fetchone()[0]
        )
    key = ec.generate_private_key(ec.SECP256R1())
    paired = c.post(
        u + "/device", json={"proof": sign(key, plan), "fingerprint": s.sha(pub(key))}
    )
    assert paired.status_code == 200, paired.text
    assert paired.json()["patient"] == "Meena R."
    with s.db() as db:
        row = db.execute(
            "select patient_id from devices where fingerprint=?", (s.sha(pub(key)),)
        ).fetchone()
    assert row[0] == state["patient"]["id"]
    assert (
        c.post(
            u + "/device",
            json={"proof": sign(key, plan), "fingerprint": s.sha(pub(key))},
        ).status_code
        == 409
    )


def test_concurrent_release_is_idempotent(env, tmp_path):
    c, u = env
    state, body = released(c, u, tmp_path)
    with ThreadPoolExecutor(2) as pool:
        results = list(
            pool.map(lambda _: c.post(u + "/release", json=body), range(2))
        )
    assert [r.status_code for r in results] == [200, 200]
    assert sorted(r.json()["duplicate"] for r in results) == [False, True]
    with s.db() as db:
        assert db.execute("select count(*) from handoffs").fetchone()[0] == 1


def test_identity_listing_is_privacy_preserving(env, tmp_path):
    c, u = env
    released(c, u, tmp_path)
    listed = c.get("/api/patients")
    assert listed.status_code == 200
    assert listed.json() == [
        {
            "id": listed.json()[0]["id"],
            "label": "Meena R.",
            "secondKind": "hospital number",
        }
    ]
    text = listed.text + c.get(u).text
    assert "Meena Ramesh" not in text and patients.DEMO[1] not in text
    assert set(c.get(u).json()["patient"]) == {
        "id",
        "label",
        "secondKind",
        "revision",
        "handoff",
    }

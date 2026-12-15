import json
import uuid
from datetime import date

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec

from scripts.walking import fixture_bundle
from . import patients, store as s
from .bundle import pointer
from .test_acceptance import env
from .test_returns import pub, sign


def session(revision, **changes):
    body = dict(
        id=str(uuid.uuid4()),
        caseId=s.CASE,
        revision=revision,
        practiceDate=str(date.today()),
        role="patient",
        attempts=[
            dict(choice="new", amount=1, time="evening"),
            dict(choice="new", amount=1, time="evening"),
        ],
        help=[],
    )
    body.update(changes)
    return body


def test_superseded_session_is_flagged_and_excluded(env, tmp_path):
    c, u = env
    first = fixture_bundle(tmp_path / "one.dose")
    assert first["revision"] == 1
    assert c.post("/api/results", json=session(1)).status_code == 200
    second = fixture_bundle(tmp_path / "two.dose")
    assert second["revision"] == 2

    stale = c.post("/api/results", json=session(1))
    assert stale.status_code == 200, stale.text
    assert c.get(u + "/impact").json()["patientSessions"] == 0

    impact = c.get(u + "/impact").json()
    assert impact["supersededSessions"] == 2
    assert impact["supersededRevisions"] == [1]
    assert impact["attempts"] == 0
    assert [r["superseded"] for r in impact["sessions"]] == [True, True]
    assert impact["sessions"][1]["latestRevision"] == 2


def test_revision_must_belong_to_the_case(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    other = str(uuid.uuid4())
    with s.db(True) as db:
        draft = db.execute("select draft from cases where id=?", (s.CASE,)).fetchone()[0]
        plan = json.loads(
            db.execute(
                "select manifest from revisions where case_id=? and rev=1", (s.CASE,)
            ).fetchone()[0]
        )
        plan["caseId"] = other
        plan["revision"] = 2
        manifest = s.canon(plan)
        signature = s.key().sign(manifest, ec.ECDSA(hashes.SHA256()))
        db.execute(
            "insert into revisions values(?,?,?,?,?,?,?)",
            (s.CASE, 2, manifest, signature, draft, "fixture", 1),
        )
    r = c.post("/api/results", json=session(2))
    assert r.status_code == 409 and "integrity" in r.text
    with s.db() as db:
        assert pointer(db, s.CASE, 1)["state"] == "superseded"
        assert pointer(db, s.CASE, 2)["state"] == "current"
        assert pointer(db, s.CASE, 9)["state"] == "superseded"
        assert pointer(db, str(uuid.uuid4()), 1)["state"] == "missing"


def test_alignment_compares_the_latest_receipt(env, tmp_path):
    c, u = env
    plan = fixture_bundle(tmp_path / "one.dose")
    key = ec.generate_private_key(ec.SECP256R1())
    c.post(
        u + "/device", json={"proof": sign(key, plan), "fingerprint": s.sha(pub(key))}
    ).raise_for_status()
    c.post(u + "/signed-return", json=sign(key, plan)).raise_for_status()
    assert c.get(u + "/device").json()["acknowledged"] is True
    assert c.get(u + "/alignment").json()["staleReceipts"] == 0

    newer = fixture_bundle(tmp_path / "two.dose")
    device = c.get(u + "/device").json()
    assert device["acknowledged"] is False
    assert device["staleReceipt"] is True
    assert device["receiptRevision"] == 1 and device["revision"] == 2
    aligned = c.get(u + "/alignment").json()
    assert aligned == {
        "latest": 2,
        "status": "active",
        "receipts": [
            {"revision": 1, "receivedAt": aligned["receipts"][0]["receivedAt"], "stale": True}
        ],
        "staleReceipts": 1,
    }

    c.post(u + "/signed-return", json=sign(key, newer)).raise_for_status()
    assert c.get(u + "/alignment").json()["staleReceipts"] == 0
    assert c.get(u + "/device").json()["acknowledged"] is True


def test_alignment_is_clinic_and_role_scoped(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    c.post("/api/login", json={"name": "presenter", "password": creds["presenter"]})
    assert c.get(u + "/alignment").status_code == 403
    c.post("/api/login", json={"name": "second", "password": creds["second"]})
    assert c.get(u + "/alignment").status_code == 404


def test_old_bundle_history_retained_but_redistribution_blocked(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    fixture_bundle(tmp_path / "two.dose")
    from scripts.walking import release_fixture
    assert c.get(u+"/bundle/2").status_code==409
    release_fixture(c,u)
    assert len(c.get(u).json()["history"])==2
    for rev, expect in [(1, 409), (2, 200), (3, 404)]:
        r = c.get(u + "/bundle/" + str(rev))
        assert r.status_code == expect
        if expect == 200:
            import io, zipfile

            with zipfile.ZipFile(io.BytesIO(r.content)) as z:
                assert json.loads(z.read("manifest.json"))["revision"] == rev
    assert c.get(u + "/alignment").json()["latest"] == 2
    assert c.get(u + "/impact").json()["supersededSessions"] == 0

import json
import uuid

import pytest

from scripts.walking import fixture_bundle, login_as
from . import patients, store as s
from .test_acceptance import env

IDENTITY = dict(name=patients.DEMO[0], second=patients.DEMO[1])


def duplicate(c, clinic="counter", name="Ravi Kumar", second=patients.DEMO[1]):
    with s.db(True) as db:
        return patients.add(db, clinic, name, second)


def move_case(patient_id):
    """Give the duplicate its own empty case, so the merge has work to do."""
    with s.db(True) as db:
        cid = str(uuid.uuid4())
        draft = db.execute("select draft from cases where id=?", (s.CASE,)).fetchone()[0]
        db.execute(
            "insert into cases(id,clinic,version,draft,review,created,patient_id) values(?,?,1,?,NULL,?,?)",
            (cid, "counter", draft, 1, patient_id),
        )
        return cid


def body(source_id, **changes):
    with s.db() as db:
        source = db.execute(
            "select * from patients where id=?", (source_id,)
        ).fetchone()
        demo = db.execute(
            "select * from patients where clinic='counter' and id<>? limit 1", (source_id,)
        ).fetchone()
    out = dict(
        **IDENTITY,
        source_name="Ravi Kumar",
        stage="request",
        into=demo["id"],
        source_label=source["label"],
        reason="Two records describe the same patient. The original was checked in person.",
        confirmed=True,
    )
    out.update(changes)
    return out


def test_merge_moves_cases_and_audits(env):
    c, u = env
    source = duplicate(c)
    cid = move_case(source)
    check = c.post(
        "/api/patients/check", json={"name": "Ravi Kumaran", "second": patients.DEMO[1]}
    ).json()
    assert {x["label"] for x in check["duplicates"]} == {"Ravi K.", "Meena R."}

    r = c.post("/api/patients/" + source + "/merge", json=body(source))
    assert r.status_code == 200, r.text
    assert r.json()["requested"] and not r.json()["merged"]
    url = "/api/patients/" + source + "/merge"
    assert c.post(url, json=body(source, stage="confirm")).status_code == 403
    login_as(c, "checker")
    r = c.post(url, json=body(source, stage="confirm"))
    assert r.json()["cases"] == 1 and r.json()["into"] == "Meena R."
    listed = c.get("/api/patients").json()
    assert [x["label"] for x in listed] == ["Meena R."]
    with s.db() as db:
        assert (
            db.execute("select patient_id from cases where id=?", (cid,)).fetchone()[0]
            == db.execute(
                "select id from patients where clinic='counter'"
            ).fetchone()[0]
        )
        events = [
            json.loads(x[0])
            for x in db.execute(
                "select data from audit where event='patient merged'"
            )
        ]
    assert events[0]["source"] == "Ravi K." and events[0]["cases"] == 1
    assert "same patient" in events[0]["reason"]


@pytest.mark.parametrize(
    "change,status",
    [
        ({"confirmed": False}, 422),
        ({"reason": "duplicate"}, 422),
        ({"source_label": "Meena R."}, 409),
        ({"second": "VIT-2041-770"}, 422),
        ({"name": "Someone Else"}, 422),
    ],
)
def test_merge_guards(env, change, status):
    c, u = env
    source = duplicate(c)
    r = c.post("/api/patients/" + source + "/merge", json=body(source, **change))
    assert r.status_code == status, r.text
    with s.db() as db:
        assert db.execute("select count(*) from patients").fetchone()[0] == 3


def test_signed_source_plan_blocks_merge(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    source = duplicate(c)
    with s.db(True) as db:
        db.execute("update cases set patient_id=? where id=?", (source, s.CASE))
    r = c.post("/api/patients/" + source + "/merge", json=body(source))
    assert r.status_code == 409 and "archive" in r.text
    with s.db() as db:
        assert (
            db.execute(
                "select patient_id from cases where id=?", (s.CASE,)
            ).fetchone()[0]
            == source
        )


def test_merge_is_clinic_and_role_scoped(env):
    c, u = env
    source = duplicate(c)
    with s.db(True) as db:
        annex = db.execute(
            "select id from patients where clinic='annex'"
        ).fetchone()[0]
    assert (
        c.post("/api/patients/" + source + "/merge", json=body(source, into=annex)).status_code
        == 404
    )
    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    c.post("/api/login", json={"name": "presenter", "password": creds["presenter"]})
    assert (
        c.post("/api/patients/" + source + "/merge", json=body(source)).status_code == 403
    )
    c.post("/api/login", json={"name": "second", "password": creds["second"]})
    assert (
        c.post("/api/patients/" + source + "/merge", json=body(source)).status_code == 404
    )


def test_unrelated_source_blocked(env):
    c, _ = env
    source = duplicate(c, second="VIT-2041-999")
    assert c.post("/api/patients/" + source + "/merge", json=body(source)).status_code == 422


@pytest.mark.parametrize("change", ["expired", "version", "membership"])
def test_stale_merge_blocked(env, change):
    c, _ = env
    source = duplicate(c)
    move_case(source)
    url = "/api/patients/" + source + "/merge"
    assert c.post(url, json=body(source)).json()["requested"]
    with s.db(True) as db:
        db.execute({"expired": "UPDATE audit SET at=0",
                    "version": "UPDATE cases SET version=version+1",
                    "membership": "UPDATE professionals SET generation=generation+1"}[change])
    login_as(c, "checker")
    assert c.post(url, json=body(source, stage="confirm")).status_code == 409

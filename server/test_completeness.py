"""One unresolved field blocks release, and the source can be restored in one action."""

import json

from .test_acceptance import env
from .test_reconcile import change
from . import store as s
from scripts.walking import fixture_bundle, login_as


def test_every_field_of_the_fixture_resolves(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    r = c.get(u).json()
    report = r["checks"]["completeness"]
    assert report["missing"] == []
    assert report["total"] == 6
    assert report["resolved"] + len(report["optionalMissing"]) == report["total"]
    assert report["confidence"] == round(report["resolved"] / 6, 2)


def test_one_missing_field_blocks_release(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    change(c, u, time=None, doctor="Use the new pack, one tablet, after food.")
    r = c.get(u).json()
    report = r["checks"]["completeness"]
    assert report["missing"] == ["time"]
    assert report["confidence"] == 0.5
    assert "time" in report["required"] and "time" not in report["optionalMissing"]
    assert "Unresolved time. Record a confirmed value before release." in r["checks"]["issues"]
    assert r["checks"]["decision"] == "hold"
    assert c.post(u + "/approve", json={"version": r["version"]}).status_code == 422


def test_restore_source_drops_the_clarification(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    change(
        c,
        u,
        clarification="Use new pack, one tablet, evening after food.",
        clarified_by="Fixture pharmacist",
    )
    r = c.get(u).json()
    assert r["checks"]["sourceDiff"]
    path = u + "/restore-source"
    assert c.post(path, json={"version": r["version"] + 1}).status_code == 409
    assert c.post(path, json={"version": r["version"]}).is_success
    after = c.get(u).json()
    assert after["draft"]["clarification"] == ""
    assert after["draft"]["clarified_by"] == ""
    assert after["checks"]["sourceDiff"] == []
    assert after["version"] == r["version"] + 1
    with s.db() as db:
        events = [
            json.loads(x[0])
            for x in db.execute(
                "select data from audit where case_id=? and event='source restored'", (s.CASE,)
            )
        ]
    assert events and "evening" in events[-1]["clarification"]
    assert c.post(path, json={"version": after["version"]}).status_code == 422


def test_presenter_cannot_restore_the_source(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    change(c, u, clarification="Use new pack, one tablet, evening.", clarified_by="Fixture")
    r = c.get(u).json()
    login_as(c, "presenter")
    assert c.post(u + "/restore-source", json={"version": r["version"]}).status_code == 403

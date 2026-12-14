import json
import pytest
from .test_acceptance import env
from scripts.walking import fixture_bundle, login_as, release_fixture
from . import store as s


def change(c, u, **fields):
    """Save one change per request, because a source edit clears a stale clarification."""
    r = c.get(u).json()
    r["draft"].update(fields)
    c.put(u, json={"version": r["version"], "draft": r["draft"]}).raise_for_status()


def test_source_fact_must_be_reconciled(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    change(c, u, doctor="Pack B, one tablet, morning after food.")
    change(
        c,
        u,
        clarification="Use new pack, one tablet, evening after food. Stop old pack.",
        clarified_by="Fixture",
    )
    r = c.get(u).json()

    c.post(u+"/product", json={"version":r["version"], "code":"SIM-B"}).raise_for_status()
    r = c.get(u).json()
    diff = r["checks"]["sourceDiff"]
    assert [x["field"] for x in diff] == ["time"]
    assert diff[0]["source"] == "morning" and diff[0]["clarification"] == "evening"
    assert "morning" in diff[0]["quote"]
    assert any(
        msg.startswith("Clarification changes or omits source time")
        for msg in r["checks"]["issues"]
    )

    def review(note):
        return c.post(
            u + "/review",
            json=dict(
                version=r["version"],
                audio=r["draft"]["audio"],
                fields=True,
                fluent=True,
                heard=True,
                reconcile=note,
            ),
        )

    assert review("") .status_code == 422
    assert review("too short").status_code == 422
    assert c.post(u + "/approve", json={"version": r["version"]}).status_code == 422

    review(
        "Prescriber confirmed the evening dose by phone; the written note is not yet updated."
    ).raise_for_status()
    with s.db() as db:
        recorded = json.loads(
            db.execute("select review from cases where id=?", (s.CASE,)).fetchone()[0]
        )
        events = [
            x[0] for x in db.execute("select event from audit where case_id=?", (s.CASE,))
        ]
    assert recorded["reconciliation"]["facts"] == diff
    assert "Prescriber confirmed" in recorded["reconciliation"]["note"]
    assert "source reconciliation" in events

    login_as(c,"checker")
    assert c.post(u + "/approve", json={"version": r["version"] + 1}).status_code == 200
    after = c.get(u).json()
    assert not after["reviewed"] and after["history"][0]["rev"] == 2

    # One reconciliation covers a single review and issue. A changed plan needs a new one.
    d = after["draft"]
    d["end"] = "2027-01-01"
    c.put(u, json={"version": after["version"], "draft": d}).raise_for_status()
    again = c.get(u).json()
    assert again["checks"]["sourceDiff"] == diff
    assert not again["reviewed"]
    assert c.post(u + "/approve", json={"version": again["version"]}).status_code == 422


def test_matching_clarification_needs_no_note(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    r = c.get(u).json()
    assert r["checks"]["sourceDiff"] == []
    c.post(
        u + "/review",
        json=dict(
            version=r["version"],
            audio=r["draft"]["audio"],
            fields=True,
            fluent=True,
            heard=True,
        ),
    ).raise_for_status()
    login_as(c,"checker")
    assert c.post(u + "/approve", json={"version": r["version"] + 1}).status_code == 200


def test_hidden_source_fact_never_approves(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    change(c, u, doctor="Do not use new pack. Pack B, morning.")
    change(
        c,
        u,
        clarification="Use new pack, one tablet, evening after food. Stop old pack.",
        clarified_by="Fixture",
    )
    r = c.get(u).json()
    assert "time" in {x["field"] for x in r["checks"]["sourceDiff"]}
    body = dict(
        version=r["version"],
        audio=r["draft"]["audio"],
        fields=True,
        fluent=True,
        heard=True,
        reconcile="The negative statement was withdrawn in a recorded call to the clinic.",
    )
    # A note cannot clear an unsupported or negative source. It must be re-documented.
    assert c.post(u + "/review", json=body).status_code == 422
    assert c.post(u + "/approve", json={"version": r["version"]}).status_code == 422

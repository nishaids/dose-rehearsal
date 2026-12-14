import json

import pytest
from fastapi.testclient import TestClient

from . import store as s
from .app import app
from .test_acceptance import env


def other_client(token):
    fresh = TestClient(app, headers={"x-dose-action": "local"})
    fresh.cookies.set("dose", token)
    return fresh


def test_stolen_session_is_revoked_and_audited(env):
    c, u = env
    token = c.cookies.get("dose")
    stolen = other_client(token)
    assert stolen.get("/api/me").status_code == 200

    body = {"user": "pharmacist", "reason": "short", "confirmed": True}
    assert c.post("/api/sessions/revoke", json=body).status_code == 422
    body["reason"] = "The counter terminal was left signed in during a shift change."
    assert c.post("/api/sessions/revoke", json={**body, "confirmed": False}).status_code == 422

    r = c.post("/api/sessions/revoke", json=body)
    assert r.status_code == 200 and r.json()["revoked"] == 1
    assert c.get("/api/me").status_code == 401
    assert stolen.get("/api/me").status_code == 401
    assert stolen.get(u).status_code == 401

    c.post(
        "/api/login",
        json={"name": "pharmacist", "password": json.loads((s.HOME / "demo-logins.json").read_bytes())["pharmacist"]},
    ).raise_for_status()
    events = c.get("/api/security/events")
    assert events.status_code == 200
    revoked = [x for x in events.json() if x["event"] == "sessions revoked"]
    assert revoked and revoked[0]["actor"] == "pharmacist"


def test_version_check_stops_a_stale_stolen_edit(env):
    c, u = env
    stolen = other_client(c.cookies.get("dose"))
    state = c.get(u).json()
    draft = state["draft"]
    c.put(u, json={"version": state["version"], "draft": draft}).raise_for_status()
    stale = stolen.put(
        u, json={"version": state["version"], "draft": {**draft, "script": "stolen edit"}}
    )
    assert stale.status_code == 409
    assert c.get(u).json()["draft"]["script"] == draft["script"]


def test_presenter_session_cannot_change_or_release(env, tmp_path):
    c, u = env
    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    c.post("/api/login", json={"name": "presenter", "password": creds["presenter"]})
    state = c.get(u).status_code
    assert state == 403
    assert c.post(u + "/release", json={}).status_code == 403
    assert c.get("/api/security/events").status_code == 403
    assert c.post("/api/sessions/revoke", json={}).status_code == 403


def test_revocation_is_clinic_scoped(env):
    c, u = env
    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    body = {
        "user": "second",
        "reason": "Testing a different clinic account from the counter.",
        "confirmed": True,
    }
    assert c.post("/api/sessions/revoke", json=body).status_code == 404
    assert c.post("/api/sessions/revoke", json={**body, "user": "absent"}).status_code == 404
    same = {**body, "user": "pharmacist"}
    assert c.post("/api/sessions/revoke", json=same).status_code == 200


def test_security_events_are_redacted(env, tmp_path):
    c, u = env
    from scripts.walking import fixture_bundle

    fixture_bundle(tmp_path / "one.dose")
    text = c.get("/api/security/events").text
    events = json.loads(text)
    assert {"edit", "review", "approve"} <= {x["event"] for x in events}
    assert "Pack B" not in text and "script" not in text
    assert [set(x) for x in events] == [{"event", "actor", "at"}] * len(events)

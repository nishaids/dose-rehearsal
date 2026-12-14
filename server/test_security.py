"""Automated security checks. These do not replace an independent penetration test."""

import json
import pytest
from fastapi.testclient import TestClient
from .test_acceptance import env
from .app import app
from . import store as s

LOCAL = {"x-dose-action": "local"}


@pytest.fixture
def raw(env):
    return TestClient(app)


def test_state_changes_need_the_local_header(env, raw):
    body = {"name": "pharmacist", "password": "wrong"}
    assert raw.post("/api/login", json=body).status_code == 403
    assert raw.post("/api/login", json=body, headers=LOCAL).status_code == 401
    assert (
        raw.post(
            "/api/login",
            json=body,
            headers={**LOCAL, "origin": "https://evil.example"},
        ).status_code
        == 403
    )
    assert raw.get("/api/me").status_code == 401


def test_host_and_response_headers(env, raw):
    assert raw.get("/api/me", headers={"host": "evil.example"}).status_code == 400
    r = raw.get("/api/evidence")
    assert r.headers["x-frame-options"] == "DENY"
    assert r.headers["x-content-type-options"] == "nosniff"
    assert "no-store" in r.headers.get("cache-control", "")


def test_unauthenticated_and_forged_sessions(env):
    c, u = env
    forged = TestClient(app, headers=LOCAL)
    assert forged.get(u).status_code == 401
    assert forged.post(u + "/approve", json={"version": 1}).status_code == 401
    forged.cookies.set("dose", "forged-token")
    assert forged.get(u).status_code == 401
    assert forged.delete(u + "/device/" + "0" * 64).status_code == 401
    with s.db(True) as db:
        db.execute("update sessions set expires=0")
    assert c.get(u).status_code == 401


def test_role_split_and_cookie_flags(env):
    c, u = env
    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    response = c.post(
        "/api/login", json={"name": "presenter", "password": creds["presenter"]}
    )
    response.raise_for_status()
    cookie = response.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=strict" in cookie
    assert c.get(u).status_code == 403
    assert c.post(u + "/approve", json={"version": 1}).status_code == 403
    c.post("/api/logout").raise_for_status()
    assert c.get("/api/me").status_code == 401


def test_oversized_body_is_refused(env):
    c, _ = env
    r = c.post(
        "/api/results",
        content=b"{}",
        headers={**LOCAL, "content-length": "9000001", "content-type": "application/json"},
    )
    assert r.status_code == 413


@pytest.mark.parametrize(
    "path",
    [
        "/api/cases/..%2F..%2Fetc/passwd",
        "/api/cases/%00",
        "/api/cases/00000000-0000-0000-0000-000000000000",
        "/api/cases/'%20OR%201=1--",
        "/api/cases/%7B%7B7*7%7D%7D",
    ],
)
def test_unknown_case_paths(env, path):
    c, _ = env
    r = c.get(path)
    assert r.status_code in (400, 404, 422)
    assert "traceback" not in r.text.lower()
    assert str(s.HOME).lower() not in r.text.lower()


def test_login_does_not_echo_or_leak(env):
    raw = TestClient(app, headers=LOCAL)
    marker = "secret-marker-should-not-echo"
    r = raw.post("/api/login", json={"name": "pharmacist", "password": marker * 20})
    assert r.status_code == 422 and marker not in r.text
    for name in ["pharmacist' --", "\u0000", "x" * 200, "٩٩٩"]:
        r = raw.post("/api/login", json={"name": name, "password": "x" * 8})
        assert r.status_code in (401, 422)
        assert "sqlite" not in r.text.lower() and "traceback" not in r.text.lower()


def test_unknown_endpoints_do_not_enumerate(env, raw):
    for path in ["/api/admin", "/openapi.json", "/docs", "/redoc"]:
        assert raw.get(path).status_code in (401, 403, 404)

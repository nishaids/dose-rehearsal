import io, json, os, uuid, zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import date
import httpx, pytest
from fastapi.testclient import TestClient
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from . import store as s, providers
from .domain import score, extract, Draft, check
from .app import app
from scripts.walking import fixture_bundle, login_as, release_fixture
from scripts.backup import backup, restore


@pytest.fixture
def env(tmp_path, monkeypatch):
    monkeypatch.setenv("DOSE_ENGINEERING", "1")
    monkeypatch.setattr(s, "HOME", tmp_path / "clinic")
    s.setup()
    c = TestClient(app, headers={"x-dose-action": "local"})
    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    c.post(
        "/api/login", json={"name": "pharmacist", "password": creds["pharmacist"]}
    ).raise_for_status()
    return c, "/api/cases/" + s.CASE


@pytest.mark.parametrize(
    "choice,amount,when,result",
    json.loads((s.ROOT / "contracts/golden.json").read_bytes()),
)
def test_scoring(choice, amount, when, result):
    assert score({"amount": 1, "time": "evening"}, choice, amount, when) == result


@pytest.mark.parametrize(
    "text",
    [
        "Use new pack. Stop old pack. Evening.",
        "Use new pack, one tablet or two tablets, evening. Stop old pack.",
        "Use new pack, half tablet, evening. Stop old pack.",
        "Pack C, one tablet, evening. Stop old pack.",
        "Use new pack, one tablet, evening as needed. Stop old pack.",
        "Use new pack, one tablet, evening. Also use pack D. Stop old pack.",
    ],
)
def test_unsupported(env, text):
    c, u = env
    d = Draft.model_validate(c.get(u).json()["draft"])
    d.clarification = text
    d.clarified_by = "Fixture"
    assert check(d)["issues"]


def test_security(env):
    c, u = env
    creds = json.loads((s.HOME / "demo-logins.json").read_bytes())
    assert c.get("/api/evidence").is_success
    assert (
        c.post(
            u + "/approve",
            headers={"origin": "https://external.example"},
            json={"version": 1},
        ).status_code
        == 403
    )
    for who, status in [("presenter", 403), ("second", 404)]:
        c.post("/api/login", json={"name": who, "password": creds[who]})
        assert c.post(u + "/approve", json={"version": 1}).status_code == status
    c.post("/api/logout")
    assert c.get("/api/evidence").status_code == 401


def test_review_race(env, tmp_path):
    c, u = env
    r = c.get(u).json()
    assert c.post(u + "/approve", json={"version": 1}).status_code == 422
    fixture_bundle(tmp_path / "one.dose")
    r = c.get(u).json()
    d = r["draft"]

    def review(v):
        return c.post(
            u + "/review",
            json=dict(
                version=v, audio=d["audio"], fields=True, fluent=True, heard=True
            ),
        )

    review(r["version"]).raise_for_status()
    v = r["version"] + 1
    assert c.put(u, json=dict(version=v - 1, draft=d)).status_code == 409
    login_as(c,"checker")
    with ThreadPoolExecutor(2) as pool:
        codes = list(
            pool.map(
                lambda _: c.post(u + "/approve", json={"version": v}).status_code,
                range(2),
            )
        )
    assert sorted(codes) == [200, 409]
    r = c.get(u).json()
    review(r["version"]).raise_for_status()
    d["script"] += " புதியது"
    c.put(u, json={"version": r["version"] + 1, "draft": d}).raise_for_status()
    assert c.post(u + "/approve", json={"version": r["version"] + 2}).status_code == 422


def test_session_and_bundle(env, tmp_path):
    c, u = env
    out = tmp_path / "one.dose"
    plan = fixture_bundle(out)
    import jsonschema

    jsonschema.validate(
        plan, json.loads((s.ROOT / "contracts/manifest-v1.schema.json").read_bytes())
    )
    with zipfile.ZipFile(out) as z:
        s.key().public_key().verify(
            z.read("signature.der"), z.read("manifest.json"), ec.ECDSA(hashes.SHA256())
        )
        assert all(s.sha(z.read(k)) == v for k, v in plan["media"].items())
        assert "doctor" not in z.read("manifest.json").decode()
    p = dict(
        id=str(uuid.uuid4()),
        caseId=s.CASE,
        revision=1,
        role="patient",
        practiceDate="2026-12-13",
        attempts=[
            dict(choice="both", amount=1, time="evening"),
            dict(choice="new", amount=1, time="evening"),
        ],
        help=["staff"],
    )
    assert c.post("/api/results", json=p).json()["scores"] == [["extra_old_pack"], []]
    assert c.post("/api/results", json=p).json()["duplicate"]
    p["role"] = "caregiver"
    assert c.post("/api/results", json=p).status_code == 422
    p.update(id=str(uuid.uuid4()), consent=True)
    c.post("/api/results", json=p).raise_for_status()
    r = c.get(u + "/impact").json()
    assert (
        r["participants"],
        r["attempts"],
        r["missingFollowup"],
        r["caregiverSessions"],
    ) == (1, 4, 1, 1)
    assert len(c.get(u).json()["history"]) == 1
    assert "firstIndependent" in c.get(u + "/impact.csv").text
    withdrawal = c.post(
        u + "/withdraw", json={"version": c.get(u).json()["version"]}
    ).json()
    assert withdrawal["revision"] == 2 and not withdrawal["media"]


def test_ocr(env):
    c, _ = env
    assert "Pack B" in c.post("/api/ocr/printed").json()["text"]
    assert not c.post("/api/ocr/blurred").json()["text"]


@pytest.mark.parametrize("failure", [401, 429, "timeout", "malformed", "wrong-id"])
def test_photo_errors(env, monkeypatch, failure):
    monkeypatch.setenv("DOSE_GEMINI_ZERO_CASH", "confirmed")
    monkeypatch.setenv("GEMINI_API_KEY", "test")
    calls = []

    def fake(req):
        calls.append(req)
        if failure == "timeout":
            raise httpx.ReadTimeout("fixture")
        if isinstance(failure, int):
            return httpx.Response(failure, headers={"Retry-After": "0"})
        out = {
            "image": "after",
            "flag": "blur",
            "observation": "Soft outline",
            "retake": "Refocus.",
        }
        return httpx.Response(
            200,
            json={
                "candidates": [
                    {
                        "content": {
                            "parts": [
                                {
                                    "text": json.dumps(out)
                                    if failure == "wrong-id"
                                    else "invalid"
                                }
                            ]
                        }
                    }
                ]
            },
        )

    result = providers.safe_run(
        "gemini",
        {"image": "before"},
        "fixture",
        client=httpx.Client(transport=httpx.MockTransport(fake)),
    )
    assert result["state"] == "local fallback" and len(calls) == (
        2 if failure == 429 else 1
    )


def test_jobs_dedupe(env):
    c, u = env
    for kind in ["gemini", "adaption", "elevenlabs"]:
        p = dict(kind=kind, version=1, confirmedSynthetic=True, confirmedScript=True)
        a = c.post(u + "/jobs", json=p).json()
        b = c.post(u + "/jobs", json=p).json()
        assert a["id"] == b["id"] and b["cached"]


def test_backup(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "p.dose")
    out = tmp_path / "b.enc"
    dest = tmp_path / "restored"
    backup(s.HOME, out, "test passphrase")
    restore(out, dest, "test passphrase")
    assert (dest / "issuer.pem").read_bytes() == (s.HOME / "issuer.pem").read_bytes()
    import sqlite3

    with sqlite3.connect(dest / "clinic.db") as conn:
        assert conn.execute("select count(*) from revisions").fetchone()[0] == 1
    conn.close()


def test_frozen_evaluation():
    from ml.dataset import evaluate

    groups = []
    for split in ["train", "test"]:
        rows = [
            json.loads(x)
            for x in (s.ROOT / ("ml/" + split + ".jsonl")).read_bytes().splitlines()
        ]
        groups.append({r["group"] for r in rows})
    assert not groups[0] & groups[1]
    assert len(rows) == 60
    assert (
        evaluate(rows, extract)
        == json.loads((s.ROOT / "ml/evaluation.json").read_bytes())["baseline"]
    )

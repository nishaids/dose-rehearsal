"""Synthetic workflow checks, including ownership and persistence on the normal routes."""
import io
from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

import httpx
import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw, ImageFont

from . import prescription_agents as agents, prescription_routes as routes, store
from .app import app, staff
from .prescription_models import Approval, Extraction, PackageRead
from .prescription_schedule import local_instant, match, occurrences, review_plan

UTC = timezone.utc
SAMPLE = "Fictional Arbor | 100 mg | tablet | 1 tablet | OD 20:00 PC"
GOOD = {
    "readable": True, "needs_retake": False,
    "extracted": {"brand_name": "Arbor Sample", "strength": "100 mg", "dosage_form": "tablet", "confidence": 0.99},
}
HEADERS = {"x-dose-action": "local"}


def clock(value):
    return datetime.fromisoformat(value).replace(tzinfo=UTC).timestamp()


def medication(**updates):
    return {
        "medicine_name_as_written": "Fictional Arbor", "brand_name": "Arbor Sample", "strength": "100 mg",
        "dosage_form": "tablet", "dose_quantity": 1, "dose_unit": "tablet", "frequency_type": "once_daily",
        "clock_times": ["20:00"], "needs_review": False, **updates,
    }


def approval(**med_updates):
    return {
        "revision": 1, "timezone": "UTC", "verified": True, "medications": [medication(**med_updates)],
    }


@pytest.fixture
def clinic(monkeypatch, tmp_path):
    monkeypatch.setattr(store, "HOME", tmp_path)
    store.setup()
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("DOSE_PRESCRIPTION_CLINIC", raising=False)
    app.dependency_overrides[staff] = lambda: {"_id": "reviewer", "clinic": "counter"}
    try:
        yield
    finally:
        app.dependency_overrides.pop(staff, None)


def client():
    return TestClient(app, headers=HEADERS)


def register(person, login):
    response = person.post("/api/patient/register", json={"login": login, "password": "fictional-long-passphrase"})
    assert response.status_code == 201, response.text


def upload(person):
    response = person.post("/api/prescriptions/upload", data={"text": SAMPLE, "synthetic": "true"})
    assert response.status_code == 201, response.text
    ident = response.json()["id"]
    draft = person.post(f"/api/prescriptions/{ident}/extract")
    assert draft.status_code == 200, draft.text
    assert draft.json()["draft"]["medications"][0]["needs_review"]
    return ident


def approve(person, ident, **med_updates):
    response = person.post(f"/api/plans/{ident}/approve", json=approval(**med_updates))
    assert response.status_code == 200, response.text
    return response.json()


def package_image(strength="100 mg"):
    clean = Image.new("RGB", (1000, 450), "white")
    draw = ImageDraw.Draw(clean)
    font = ImageFont.truetype("DejaVuSans.ttf", size=48)
    draw.multiline_text((40, 40), f"BRAND: Arbor Sample\nSTRENGTH: {strength}\nFORM: tablet", font=font, fill="black", spacing=24)
    out = io.BytesIO()
    clean.save(out, "PNG")
    return out.getvalue()


def scan(person, occurrence, strength="100 mg"):
    response = person.post("/api/medicine-scans", data={"occurrence_id": occurrence},
                           files={"file": ("package.png", package_image(strength), "image/png")})
    assert response.status_code == 201, response.text
    return response.json()


def test_full_patient_journey(clinic, monkeypatch):
    wall = [clock("2026-01-04T19:00:00")]
    monkeypatch.setattr(routes.time, "time", lambda: wall[0])
    owner, helper, reviewer = client(), client(), client()
    register(owner, "patient")
    register(helper, "caregiver")

    ident = upload(owner)
    assert helper.get(f"/api/prescriptions/{ident}/draft").status_code == 404
    assert owner.get("/api/plans/current").json() is None
    assert reviewer.get(f"/api/prescription-review/{ident}/source").text == SAMPLE
    with store.db() as connection:
        cipher = connection.execute("SELECT source FROM rx_prescriptions").fetchone()[0]
        assert SAMPLE.encode() not in cipher
    assert reviewer.post(f"/api/plans/{ident}/approve", json=approval(clock_times=[])).status_code == 422
    plan = approve(reviewer, ident)
    assert plan["version"] == 1
    assert reviewer.post(f"/api/plans/{ident}/approve", json=approval()).status_code == 409

    dose, = owner.get("/api/doses/today").json()["doses"]
    occurrence = dose["id"]
    assert not dose["can_scan"] and dose["status"] == "pending"
    assert owner.post("/api/reminders/preferences", json={"enabled": True, "lead_minutes": 15}).status_code == 200
    wall[0] = clock("2026-01-04T19:44:59")
    assert not owner.post("/api/reminders/claim").json()
    wall[0] += 1
    result, = owner.post("/api/reminders/claim").json()
    assert result["phase"] == "before"
    assert not owner.post("/api/reminders/claim").json()
    assert scan(owner, occurrence, "50 mg")["reason_code"] == "strength_mismatch"
    assert scan(owner, occurrence)["overall_verdict"] == "green"
    assert owner.get("/api/adherence/summary").json()["summary"]["taken"] == 0
    assert helper.post(f"/api/doses/{occurrence}/confirm-taken", json={"quantity": 1}).status_code == 404

    wall[0] = clock("2026-01-04T20:00:00")
    assert owner.post(f"/api/doses/{occurrence}/confirm-taken", json={"quantity": 1}).json()["status"] == "taken"
    retry = owner.post(f"/api/doses/{occurrence}/confirm-taken", json={"quantity": 2})
    assert retry.json()["actual"] == 1
    assert owner.get("/api/adherence/history?days=7").json()["summary"]["percentage"] == 100
    code = owner.post("/api/caregiver/invite").json()["code"]
    assert helper.post("/api/caregiver/accept", json={"code": code}).status_code == 200
    overview, = helper.get("/api/caregiver/overview").json()
    assert overview["adherence"]["summary"]["taken"] == 1
    assert helper.post(f"/api/doses/{occurrence}/skip").status_code == 404
    assert owner.delete("/api/caregiver/access").status_code == 200
    assert helper.get("/api/caregiver/overview").json() == []

    wall[0] = clock("2026-01-05T18:20:00")
    assert owner.post("/api/patient/login", json={"login": "patient", "password": "fictional-long-passphrase"}).status_code == 200
    ident = upload(owner)
    newer = approve(reviewer, ident, clock_times=["19:00", "20:00"], frequency_type="twice_daily")
    assert newer["version"] == 2
    wall[0] = clock("2026-01-05T19:00:00")
    first, second = owner.get("/api/doses/today").json()["doses"]
    assert scan(owner, first["id"])["overall_verdict"] == "green"
    assert owner.post(f"/api/doses/{first['id']}/confirm-taken", json={"quantity": 0.5}).json()["status"] == "partial"
    wall[0] = clock("2026-01-05T20:01:00")
    assert owner.post(f"/api/doses/{second['id']}/skip").json()["status"] == "skipped"
    aggregate = owner.get("/api/adherence/history").json()
    assert aggregate["summary"]["eligible"] == 3
    assert [aggregate["summary"][key] for key in ("taken", "partial", "skipped")] == [1, 1, 1]
    assert [event["event"] for event in owner.get(f"/api/audit/{occurrence}").json()] == [
        "package scanned", "package scanned", "intake recorded",
    ]
    with store.db() as connection:
        assert connection.execute("SELECT COUNT(*) FROM rx_intake").fetchone()[0] == 3


@pytest.mark.parametrize(("freq", "fields", "included", "excluded"), [
    ("weekly", {"weekday": "monday"}, "2026-01-05", "2026-01-04"),
    ("every_n_days", {"interval_days": 2, "start_date": "2026-01-05"}, "2026-01-07", "2026-01-06"),
    ("specific_dates", {"specific_dates": ["2026-01-05"]}, "2026-01-05", "2026-01-06"),
    ("once_daily", {"start_date": "2026-01-02", "duration_days": 3}, "2026-01-04", "2026-01-05"),
    ("meal_based", {"timing_slots": ["breakfast"], "clock_times": []}, "2026-01-04", None),
])
def test_schedule_types(freq, fields, included, excluded):
    payload = approval(frequency_type=freq, **fields)
    payload["slot_clocks"] = {"breakfast": "08:15"}
    med, = review_plan(Approval.model_validate(payload))
    assert len(list(occurrences(med, ZoneInfo("UTC"), date.fromisoformat(included)))) == 1
    if excluded:
        assert list(occurrences(med, ZoneInfo("UTC"), date.fromisoformat(excluded))) == []


def test_prn_and_daylight_saving():
    plan = Approval.model_validate(approval(frequency_type="prn", clock_times=[], instructions_raw="PRN as written"))
    med, = review_plan(plan)
    assert not list(occurrences(med, ZoneInfo("UTC"), date(2026, 1, 1)))
    ny = ZoneInfo("America/New_York")
    assert local_instant(date(2026, 3, 8), "02:30", ny).isoformat() == "2026-03-08T07:30:00+00:00"
    assert local_instant(date(2026, 11, 1), "01:30", ny).isoformat() == "2026-11-01T05:30:00+00:00"


def test_package_comparison():
    med, = review_plan(Approval.model_validate(approval(aliases=["Verified Alternative"])))
    expected = [("a", med)]
    assert match(PackageRead.model_validate(GOOD), expected, "a")["alias_match_used"]
    for changes, color, reason in [
        ({"brand_name": "Unrelated"}, "red", "name_not_in_plan"),
        ({"strength": "99 mg"}, "red", "strength_mismatch"),
        ({"dosage_form": "capsule"}, "red", "dosage_form_mismatch"),
        ({"strength": None}, "amber", "strength_unreadable"),
        ({"brand_name": "Arbr Sample"}, "amber", "ambiguous_candidates"),
    ]:
        reading = PackageRead.model_validate({**GOOD, "extracted": {**GOOD["extracted"], **changes}})
        result = match(reading, expected, "a")
        assert (result["overall_verdict"], result["reason_code"]) == (color, reason)
    assert match(PackageRead.model_validate(GOOD), expected + [("b", med)], "a")["overall_verdict"] == "amber"
    blocked = PackageRead.model_validate({**GOOD, "needs_retake": True, "retake_reason_code": "multiple_packages"})
    assert match(blocked, expected, "a")["reason_code"] == "multiple_packages"


def test_gemini_contract_and_fallback(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-only")
    monkeypatch.setenv("DOSE_GEMINI_ZERO_CASH", "confirmed")
    calls = []
    draft = Extraction(readable=True, medications=[medication_model_without_frequency()])

    def handler(request):
        assert request.headers["x-goog-api-key"] == "test-only"
        assert "key=" not in str(request.url)
        calls.append(request)
        return httpx.Response(200, json={"candidates": [
            {"finishReason": "STOP", "content": {"parts": [{"text": draft.model_dump_json()}]}},
        ]})

    with httpx.Client(transport=httpx.MockTransport(handler)) as fake:
        result, engine, problem = agents.run("prescription", SAMPLE.encode(), "text", lambda: True, fake)
        assert engine == "gemini" and not problem and len(calls) == 1
        assert "frequency_type" in result.medications[0].uncertain_fields
        result, engine, problem = agents.run("prescription", SAMPLE.encode(), "text", lambda: False, fake)
        assert engine == "local transcription" and "limit" in problem and len(calls) == 1
        assert result.medications[0].frequency_type == "once_daily"

    def denied(request):
        raise httpx.ProxyError("egress unavailable", request=request)

    with httpx.Client(transport=httpx.MockTransport(denied)) as fake:
        result, engine, problem = agents.run("prescription", SAMPLE.encode(), "text", lambda: True, fake)
        assert engine == "local transcription" and "unavailable" in problem
        assert result.medications[0].needs_review


def medication_model_without_frequency():
    from .prescription_models import Medication
    return Medication(medicine_name_as_written="Fictional Arbor", strength="100 mg")


def test_web_push_encryption_and_deduplication(clinic, monkeypatch):
    import json

    import http_ece
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import ec

    from . import prescription_reminders as push

    wall = [clock("2026-01-04T19:00:00")]
    monkeypatch.setattr(routes.time, "time", lambda: wall[0])
    monkeypatch.setenv("DOSE_WEB_PUSH_SUBJECT", "mailto:reviewer@example.org")
    owner = client()
    register(owner, "patientpush")
    approve(client(), upload(owner))
    assert owner.post("/api/reminders/preferences", json={"enabled": True, "lead_minutes": 15}).status_code == 200
    key = ec.generate_private_key(ec.SECP256R1())
    public_key = key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    secret = b"fictional-secret"
    import base64

    encoded = lambda value: base64.urlsafe_b64encode(value).decode().rstrip("=")
    subscription = {
        "endpoint": "https://fcm.googleapis.com/fcm/send/fictional",
        "public_key": encoded(public_key),
        "auth_secret": encoded(secret),
    }
    assert len(owner.get("/api/reminders/push").json()["public_key"]) == 87
    assert owner.post("/api/reminders/push", json={**subscription, "endpoint": "https://localhost/api/"}).status_code == 422
    assert owner.post("/api/reminders/push", json=subscription).status_code == 200
    seen = []

    def receive(request):
        assert request.url.host == "fcm.googleapis.com"
        assert request.headers["authorization"].startswith("vapid t=")
        assert request.headers["content-encoding"] == "aes128gcm"
        decrypted = http_ece.decrypt(request.content, private_key=key, auth_secret=secret)
        seen.append(json.loads(decrypted))
        assert set(seen[-1]) == {"tag"}
        return httpx.Response(201)

    with httpx.Client(transport=httpx.MockTransport(receive)) as fake:
        wall[0] = clock("2026-01-04T19:45:00")
        push.tick(fake, wall[0], push.subject())
        push.tick(fake, wall[0], push.subject())
        assert len(seen) == 1
        assert owner.post("/api/reminders/claim").json() == []
        wall[0] = clock("2026-01-04T20:30:00")
        push.tick(fake, wall[0], push.subject())
        assert len(seen) == 2 and seen[0] != seen[1]

import json, uuid
from types import SimpleNamespace
import httpx, pytest
from .test_acceptance import env
from . import store as s, providers
from scripts.walking import fixture_bundle


def test_source_edit_invalidates_clarification(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    r = c.get(u).json()
    r["draft"]["doctor"] = "Pack A. Taper."
    c.put(u, json={"version": r["version"], "draft": r["draft"]}).raise_for_status()
    r = c.get(u).json()
    assert not r["draft"]["clarification"] and r["checks"]["issues"]


def test_replaced_audio_cannot_survive_script_edit(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    r = c.get(u).json()
    c.post(
        u + "/audio",
        params={"version": r["version"], "consent": "true"},
        files={"file": ("sample.wav", (s.FIX / "change.wav").read_bytes())},
    ).raise_for_status()
    r = c.get(u).json()
    r["draft"]["script"] += "."
    c.put(u, json={"version": r["version"], "draft": r["draft"]}).raise_for_status()
    result = c.post(
        u + "/review",
        json=dict(
            heard=True,
            fluent=True,
            fields=True,
            version=r["version"] + 1,
            audio=r["draft"]["audio"],
        ),
    )
    assert result.status_code == 422


def test_custom_prompt_replaces_only_draft(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    r = c.get(u).json()
    c.post(
        u + "/audio",
        params={"version": r["version"], "consent": "true", "prompt": "pack"},
        files={"file": ("sample.wav", (s.FIX / "help.wav").read_bytes())},
    ).raise_for_status()
    assert c.get(u + "/prompt/pack").content == (s.FIX / "help.wav").read_bytes()
    assert (
        c.get(u + "/revision-audio/1?prompt=pack").content
        == (s.FIX / "pack.wav").read_bytes()
    )


@pytest.mark.parametrize("kind", ["elevenlabs", "gemini"])
@pytest.mark.parametrize("code", [200, 401, 429, 500])
def test_sponsor_doubles(env, monkeypatch, kind, code):
    monkeypatch.setenv(kind.upper() + "_API_KEY", "test")
    monkeypatch.setenv("DOSE_" + kind.upper() + "_ZERO_CASH", "confirmed")
    monkeypatch.setenv("ELEVENLABS_VOICE_ID", "fixturevoice01")
    script = json.loads((s.FIX / "scripts.json").read_bytes())["guide"]
    calls = []

    def fake(request):
        calls.append(request)
        body = json.loads(request.content)
        if kind == "elevenlabs":
            assert body["text"] == script and body["language_code"] == "ta"
            return httpx.Response(code, content=b"ID3" + bytes(64))
        response = {
            "image": "before",
            "flag": "blur",
            "observation": "Soft edge",
            "retake": "Refocus",
        }
        return httpx.Response(
            code,
            json={
                "candidates": [{"content": {"parts": [{"text": json.dumps(response)}]}}]
            },
        )

    result = providers.safe_run(
        kind,
        {"image": "before", "script": script},
        "test",
        client=httpx.Client(transport=httpx.MockTransport(fake)),
    )
    assert (result["state"] == "live") == (code == 200)
    assert len(calls) == 1


def test_training_idempotency(env, monkeypatch):
    from unittest.mock import MagicMock

    for k, v in {
        "ADAPTION_API_KEY": "fixture",
        "DOSE_ADAPTION_ZERO_CASH": "confirmed",
        "DOSE_LABELS_REVIEWED": "confirmed",
        "ADAPTION_MODEL": "fixture",
    }.items():
        monkeypatch.setenv(k, v)
    client = MagicMock()
    client.datasets.upload_file.return_value = SimpleNamespace(dataset_id="synthetic")
    client.datasets.get_status.return_value = SimpleNamespace(
        status="succeeded", row_count=240
    )
    client.autoscientist.create.return_value = SimpleNamespace(id="run-test")
    client.autoscientist.get.return_value = SimpleNamespace(
        id="run-test", status="running"
    )
    constructor = MagicMock()
    constructor.return_value.__enter__.return_value = client
    monkeypatch.setattr("adaption.Adaption", constructor)
    for _ in range(2):
        assert providers.run("adaption", {}, "fixture")["run"] == "run-test"
    client.autoscientist.create.assert_called_once()
    assert (
        client.autoscientist.create.call_args.kwargs["augmentation_domain_rows"] == 760
    )


def test_clock_conflict_and_empty_audio(env):
    from .domain import Draft, check

    c, u = env
    d = Draft.model_validate(c.get(u).json()["draft"])
    d.clock = "08:10"
    assert any("Clock conflicts" in x for x in check(d)["issues"])
    r = c.post(
        u + "/audio",
        params={"version": 1, "consent": "true"},
        files={"file": ("truncated.wav", (s.FIX / "guide.wav").read_bytes()[:450])},
    )
    assert r.status_code == 422
    assert c.get(u).json()["version"] == 1

"""Isolated playback, release and provider failure regressions."""

import json, io, zipfile, wave
import httpx, pytest
from .test_acceptance import env
from . import store as s, voice, providers
from scripts.walking import fixture_bundle, login_as, release_fixture


def test_public_never_serves_engineering(env, monkeypatch):
    c, u = env
    assert c.get("/demo-media/guide.wav").is_success
    monkeypatch.delenv("DOSE_ENGINEERING")
    assert c.get("/demo-voice").json() == {"status": "pending", "clips": {}}
    assert c.get("/demo-media/guide.wav?v=old").status_code == 404
    assert c.get(u + "/audio").status_code == 404
    assert c.get(u + "/prompt/change").status_code == 404
    assert c.get("/tamil-preview").headers["cache-control"] == "no-store"
    assert len(c.get(u).json()["missingAudio"]) == 8
    assert "ஒரு முழு மாத்திரை" in c.get("/tamil-preview").text


def test_superseded_release_and_stale_media(env, tmp_path, monkeypatch):
    c, u = env
    fixture_bundle(tmp_path / "r1.dose")
    monkeypatch.delenv("DOSE_ENGINEERING")
    state = c.get(u).json()
    d = state["draft"]
    d["script"] = voice.lines()["guide"]
    c.put(u, json={"version": state["version"], "draft": d}).raise_for_status()

    def review():
        r = c.get(u).json()
        return c.post(
            u + "/review",
            json={
                "version": r["version"],
                "fields": True,
                "heard": True,
                "fluent": True,
                "audio": r["draft"]["audio"],
            },
        )

    assert review().status_code == 422
    for i, k in enumerate(voice.lines()):
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(16000)
            w.writeframes(bytes([i + 1, 0]) * 1600)
        c.post(
            u + "/audio",
            params={
                "prompt": k,
                "consent": True,
                "version": c.get(u).json()["version"],
            },
            files={"file": ("test.wav", buf.getvalue())},
        ).raise_for_status()
    review().raise_for_status()
    login_as(c,"checker")
    c.post(
        u + "/approve", json={"version": c.get(u).json()["version"]}
    ).raise_for_status()
    release_fixture(c,u)
    manifest = zipfile.ZipFile(io.BytesIO(c.get(u + "/bundle/2").content)).read(
        "manifest.json"
    )
    (s.HOME / "public-audio.json").write_bytes(
        s.canon({"manifest": s.sha(manifest), "scripts": s.sha(s.canon(voice.lines()))})
    )
    digest = c.get("/demo-voice").json()["clips"]
    assert len(set(digest.values())) == 8
    assert c.get("/demo-media/guide.wav?v=earlier").status_code == 410
    for k, h in digest.items():
        response = c.get("/demo-media/" + k + ".wav?v=" + h)
        assert response.headers["cache-control"] == "no-store"
        assert s.sha(response.content) == h
    c.post(
        u + "/withdraw", json={"version": c.get(u).json()["version"]}
    ).raise_for_status()
    assert c.get("/demo-media/guide.wav?v=" + digest["guide"]).status_code == 404


def test_sample_hash_guard(env):
    root = s.HOME / "voice-review"
    root.mkdir()
    (root / "A.mp3").write_bytes(b"sample")
    (root / "A.json").write_bytes(
        s.canon({"audio": s.sha(b"sample"), "scriptHash": s.sha(b"superseded")})
    )
    assert voice.preview_file("A") is None


@pytest.mark.parametrize("code", [429, None])
def test_status_retained_without_exposing_provider_body(monkeypatch, code):
    monkeypatch.setenv("GEMINI_API_KEY", "test")
    monkeypatch.setenv("DOSE_GEMINI_ZERO_CASH", "confirmed")

    def fail(request):
        if not code:
            raise httpx.ReadTimeout("do not expose")
        return httpx.Response(code, text="do not expose")

    result = providers.safe_run(
        "gemini",
        {"image": "before"},
        "fixture",
        client=httpx.Client(transport=httpx.MockTransport(fail)),
    )
    assert result["reason"] == ("HTTP 429" if code else "Timed out")
    assert result["state"] == "local fallback" and result["photo"]["flag"] == "blur"
    assert "do not expose" not in str(result)


def test_semantic_holdout():
    train, test = (
        [
            json.loads(line)
            for line in (s.ROOT / "ml" / (part + ".jsonl")).read_bytes().splitlines()
        ]
        for part in ("train", "test")
    )
    assert len({r["text"] for r in train + test}) == 300
    assert not {s.canon(r["labels"]) for r in train}.intersection(
        s.canon(r["labels"]) for r in test
    )
    assert any(
        r["labels"]["time"] == "evening"
        and r["labels"]["amount"] is None
        and r["labels"]["unit"] is None
        for r in test
    )

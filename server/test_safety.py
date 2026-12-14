"""Safety properties for the fictional signed format. No provider traffic."""

import json
import pytest
from pydantic import ValidationError
from .test_acceptance import env
from . import store as s, voice
from .providers import Photo
from .domain import Attempt, Draft, check
from scripts.walking import fixture_bundle


def review(c, url):
    response = c.get(url).json()
    return c.post(
        url + "/review",
        json={
            "version": response["version"],
            "audio": response["draft"]["audio"],
            "fluent": True,
            "heard": True,
            "fields": True,
        },
    )


def prepared(env, tmp_path):
    c, url = env
    fixture_bundle(tmp_path / "plan.dose")
    state = c.get(url).json()
    c.post(
        url + "/audio",
        params=dict(version=state["version"], consent=True),
        files={"file": ("clip.wav", (s.FIX / "amount.wav").read_bytes())},
    ).raise_for_status()
    review(c, url).raise_for_status()
    return c, url, c.get(url).json()


@pytest.mark.parametrize(
    "field,value,extra",
    [
        ("clock", "19:30", ""),
        ("start", "2026-11-10", " from 2026-11-10"),
        ("end", "2026-11-19", " until 2026-11-19"),
        ("clarified_by", "Second fixture", ""),
    ],
)
def test_guide_schedule_binding(env, tmp_path, field, value, extra):
    c, u, r = prepared(env, tmp_path)
    draft = r["draft"]
    draft[field] = value
    draft["clarification"] += extra
    c.put(u, json={"version": r["version"], "draft": draft}).raise_for_status()
    changed = c.get(u).json()
    assert (
        not changed["checks"]["issues"]
        and changed["replaceGuide"]
        and not changed["reviewed"]
    )
    assert c.get(u + "/audio").status_code == 404
    assert review(c, u).status_code == 422
    assert (
        c.post(u + "/approve", json={"version": changed["version"]}).status_code == 422
    )
    assert len(c.get(u).json()["history"]) == 1


@pytest.mark.parametrize("mutation", ["seal", "clock", "damage", "missing", "script"])
def test_recheck_content_inside_issue_transaction(env, tmp_path, mutation, monkeypatch):
    c, u, r = prepared(env, tmp_path)
    path = s.HOME / "media" / r["draft"]["audio"]
    if mutation == "damage":
        path.write_bytes(b"damaged")
    elif mutation == "missing":
        path.unlink()
    elif mutation == "script":
        old = voice.lines()
        monkeypatch.setattr(voice, "lines", lambda: {**old, "pack": "changed"})
    else:
        with s.db(True) as db:
            if mutation == "seal":
                db.execute(
                    "update cases set review=json_remove(review,'$.seal') where id=?",
                    (s.CASE,),
                )
            else:
                db.execute(
                    "update cases set draft=json_set(draft,'$.clock','20:10') where id=?",
                    (s.CASE,),
                )
    assert c.post(u + "/approve", json={"version": r["version"]}).status_code == 422
    if mutation in {"damage", "missing"}:
        assert c.get(u + "/audio").status_code == 422
        assert review(c, u).status_code == 422
    assert len(c.get(u).json()["history"]) == 1
    # A damaged draft must not prevent withdrawing an existing revision.
    assert (
        c.post(u + "/withdraw", json={"version": r["version"]}).json()["status"]
        == "withdrawn"
    )


@pytest.mark.parametrize("amount", [True, False, "1", 1.0, 1.5, 0, -1, 4])
def test_no_quantity_coercion(amount):
    with pytest.raises(ValidationError):
        Draft(
            doctor="synthetic",
            pharmacist="",
            script="fixture",
            audio="0" * 64,
            amount=amount,
        )
    with pytest.raises(ValidationError):
        Attempt(choice="new", amount=amount, time="evening")


@pytest.mark.parametrize(
    "source",
    [
        "Pack B, morning.",
        "Pack B, evening before food.",
        "Pack B, evening until 2027-01-01.",
        "Pack B, two tablets.",
        "Pack B, evening or morning.",
        "Do not use new pack.",
    ],
)
def test_clarification_cannot_hide_source(env, source):
    c, u = env
    d = Draft.model_validate(c.get(u).json()["draft"])
    d.doctor = source
    d.amount = 1
    d.clarified_by = "Fixture"
    d.clarification = "Use new pack, one tablet, evening after food. Stop old pack."
    result = check(d)
    assert result["issues"] and result["sourceEvidence"]


def test_quality_is_never_product_authority(env):
    c, u = env
    original = c.get(u).json()
    with pytest.raises(ValidationError):
        Photo(
            image="after",
            flag="clear",
            observation="fixture",
            retake="",
            pack="new",
            approved=True,
        )
    response = c.post(
        u + "/jobs",
        json={
            "version": original["version"],
            "confirmedSynthetic": True,
            "kind": "gemini",
            "image": "after",
        },
    )
    response.raise_for_status()
    with s.db(True) as db:
        db.execute(
            "update jobs set status='finished', result=? where id=?",
            (
                json.dumps(
                    {"photo": {"flag": "clear", "pack": "new", "approved": True}}
                ),
                response.json()["id"],
            ),
        )
    assert original == c.get(u).json()
    assert (
        c.post(u + "/approve", json={"version": original["version"]}).status_code == 422
    )
    assert (
        c.post(
            u + "/bind/" + response.json()["id"], json={"version": original["version"]}
        ).status_code
        == 422
    )


def test_stale_public_clip_version(env):
    c, _ = env
    folder = s.HOME / "voice-review"
    folder.mkdir()
    raw = b"sample"
    (folder / "guide.mp3").write_bytes(raw)
    (folder / "guide.json").write_bytes(
        s.canon(
            {"audio": s.sha(raw), "scriptHash": s.sha(voice.lines()["guide"].encode())}
        )
    )
    assert c.get("/tamil-preview/guide?v=older").status_code == 410
    assert c.get("/tamil-preview/guide?v=" + s.sha(raw)).content == raw

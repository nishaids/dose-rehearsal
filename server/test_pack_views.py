import json
import io
import zipfile
from datetime import timedelta
from .test_acceptance import env
from .test_safety import review
from . import pack_capture, store as s
from scripts.walking import login_as, fixture_bundle, release_fixture


def capture(c, u, back="old.jpg", **changes):
    row = c.get(u).json()
    info = dict(
        code="SIM-B",
        batch="TEST",
        expires=str(pack_capture.today() + timedelta(days=90)),
        legible=True,
        confirmed=True,
    )
    info.update(changes)
    return c.post(
        u + "/pack-views?fictional=true&version=" + str(row["version"]),
        files={
            "front": ("a.jpg", (s.FIX / "new.jpg").read_bytes(), "image/jpeg"),
            "back": ("b.jpg", (s.FIX / back).read_bytes(), "image/jpeg"),
            "label": ("label.json", json.dumps(info), "application/json"),
        },
    )


def test_capture_integrity(env, tmp_path):
    c, u = env
    fixture_bundle(tmp_path / "one.dose")
    # Test images exercise the byte pipeline only, not real package identification.
    for wrong in [
        dict(back="new.jpg"),
        dict(legible=False),
        dict(code="SIM-B-XR"),
        dict(code="SIM-B-2"),
        dict(expires="2020-01-01"),
    ]:
        assert capture(c, u, **wrong).raise_for_status().json()["quarantine"]
        assert review(c, u).status_code == 422
    r = c.get(u).json()
    assert (
        c.post(
            u + "/product", json={"version": r["version"], "code": "SIM-B"}
        ).status_code
        == 409
    )
    assert c.get(u + "/revision-audio/1").status_code == 422
    assert not capture(c, u).raise_for_status().json()["quarantine"]
    r = c.get(u).json()
    assert c.get(u + "/revision-pack/1/new").status_code == 409
    views = r["product"]["views"]
    for side in ("front", "back"):
        assert (
            s.sha(
                c.get(
                    u + "/pack-views/" + side + "?version=" + str(r["version"])
                ).content
            )
            == views[side]
        )
    review(c, u).raise_for_status()
    login_as(c, "checker")
    r = c.get(u).json()
    c.post(u + "/approve", json={"version": r["version"]}).raise_for_status()
    release_fixture(c, u)
    archive = c.get(u + "/bundle/2").raise_for_status()
    signed = zipfile.ZipFile(io.BytesIO(archive.content)).read("new.jpg")
    assert s.sha(signed) == views["front"]
    assert c.get(u + "/revision-pack/2/new").content == signed
    assert c.get(u + "/revision-audio/1").status_code == 410
    (s.HOME / "media" / views["back"]).write_bytes(b"damage")
    assert c.get(u + "/bundle/2").status_code == 422
    assert c.get(u + "/revision-audio/2").status_code == 422
    v = c.get(u).json()["version"]
    c.post(u + "/withdraw", json={"version": v}).raise_for_status()
    assert c.get(u + "/revision-pack/2/new").status_code == 410
    assert c.get(u + "/revision-audio/2").status_code == 410


def test_stored_signature_and_snapshot(env, tmp_path):
    import pytest
    from fastapi import HTTPException
    from .bundle import verified_plan

    fixture_bundle(tmp_path / "one.dose")
    with s.db() as db:
        row = dict(db.execute("SELECT * FROM revisions WHERE rev=1").fetchone())
        assert verified_plan(db, row)["amount"] == 1
        for bad in [
            dict(signature=b"invalid"),
            dict(snapshot=json.dumps(dict(json.loads(row["snapshot"]), amount=3))),
            dict(rev=2),
        ]:
            with pytest.raises(HTTPException) as error:
                verified_plan(db, dict(row, **bad))
            assert error.value.status_code == 409

import io
from PIL import Image, ImageDraw, ImageFont
import pytest
from . import store as s, patients
from .test_acceptance import env
from scripts.walking import login_as


def upload(c, u, name="note.png", body=None, mime="image/png", version=1):
    data = body if body is not None else (s.FIX / "printed.png").read_bytes()
    return c.post(
        u + f"/documents?version={version}&fictional=true",
        files={"file": (name, data, mime)},
    )


def confirm(preview):
    return {
        **preview,
        "version": 1,
        "name": patients.DEMO[0],
        "second": patients.DEMO[1],
        "confirmed": True,
    }


def test_document_review_and_replay(env):
    c, u = env
    preview = upload(c, u).raise_for_status().json()
    scan = preview["scan"]
    assert scan["lines"][0]["box"] and not scan["uncertain"]
    assert scan["candidate"]["fields"]["amount"] is None
    assert not c.get(u).json()["document"]
    endpoint = u + "/documents/confirm"
    data = confirm(preview)
    assert c.post(endpoint, json=dict(data, second="wrong")).status_code == 422
    assert (
        c.post(endpoint, json=dict(data, scan=dict(scan, text="altered"))).status_code
        == 409
    )
    assert c.post(endpoint, json=data).is_success
    assert c.post(endpoint, json=data).status_code == 409
    after = c.get(u).json()
    assert not after["reviewed"] and after["draft"]["pack"] is None
    assert after["draft"]["doctor"] == scan["text"]
    assert after["document"]["scan"]["digest"] == s.sha(
        (s.FIX / "printed.png").read_bytes()
    )
    assert (
        c.put(
            u, json=dict(version=2, draft=dict(after["draft"], doctor="erased"))
        ).status_code
        == 409
    )
    assert c.post(u + "/approve", json={"version": 2}).status_code == 422


def test_multiline_pdf_raster(env):
    c, u = env
    with Image.open(s.FIX / "printed.png") as note:
        img = Image.new("RGB", (1000, 390), "white")
        img.paste(note, (0, 0))
        img.paste(note, (0, 180))
        stream = io.BytesIO()
        img.save(stream, "PDF", resolution=144.0)
    result = (
        upload(c, u, "note.pdf", stream.getvalue(), "application/pdf")
        .raise_for_status()
        .json()["scan"]
    )
    assert len(result["lines"]) == 2
    assert len(result["candidate"]["evidence"]["pack"]) == 2


def test_document_format_and_actor(env):
    c, u = env
    assert upload(c, u, "note.jpg").status_code == 415
    assert upload(c, u, body=b"bad").status_code == 422
    assert upload(c, u, body=b"x" * (4194304 + 1)).status_code == 413
    assert (
        upload(
            c, u, "note.pdf", b"%PDF-1.7 /Launch %%EOF", "application/pdf"
        ).status_code
        == 422
    )
    assert upload(c, u, version=99).status_code == 409
    assert upload(c, u.replace(s.CASE, "different")).status_code == 404
    preview = upload(c, u).raise_for_status().json()
    login_as(c, "presenter")
    assert upload(c, u).status_code == 403
    assert c.post(u + "/documents/confirm", json=confirm(preview)).status_code == 403

"""The public demo accepts only explicitly released fictional audio."""

import os, json
from fastapi import HTTPException
from fastapi.responses import HTMLResponse, FileResponse
from html import escape
from . import store as s


def engineering():
    return (
        os.getenv("DOSE_ENGINEERING") == "1"
        and s.HOME.resolve() != (s.ROOT / ".private").resolve()
    )


def lines():
    return json.loads((s.FIX / "tamil-review.json").read_bytes())


def legacy(name, digest):
    return digest == s.sha((s.FIX / (name + ".wav")).read_bytes())


def approved():
    if engineering():
        return {n: s.FIX / (n + ".wav") for n in lines()}
    release = s.HOME / "public-audio.json"
    if not release.exists():
        return {}
    data = json.loads(release.read_bytes())
    with s.db() as c:
        row = c.execute(
            "select manifest,snapshot from revisions where case_id=? order by rev desc limit 1",
            (s.CASE,),
        ).fetchone()
    if not row:
        return {}
    plan = json.loads(row["manifest"])
    if (
        plan["status"] != "active"
        or s.sha(row["manifest"]) != data["manifest"]
        or data["scripts"] != s.sha(s.canon(lines()))
    ):
        return {}
    if (
        plan["pack"],
        plan["amount"],
        plan["time"],
        plan["food"],
        json.loads(row["snapshot"])["script"],
    ) != ("new", 1, "evening", "after", lines()["guide"]):
        return {}
    files = {}
    for name in lines():
        digest = plan["media"]["guide.audio" if name == "guide" else name + ".wav"]
        path = s.HOME / "media" / digest
        if (
            legacy(name, digest)
            or not path.exists()
            or s.sha(path.read_bytes()) != digest
        ):
            return {}
        files[name] = path
    return files


def media(name, version=None):
    f = approved().get(name)
    if f is None:
        raise HTTPException(404, "Tamil listening review pending")
    if version and s.sha(f.read_bytes()) != version:
        raise HTTPException(410, "Audio revision changed. Reload the walkthrough.")
    return FileResponse(
        f,
        media_type="audio/wav" if f.read_bytes()[:4] == b"RIFF" else "audio/mpeg",
        headers={"Cache-Control": "no-store"},
    )


def routes(app):
    @app.get("/demo-voice")
    def status():
        files = approved()
        return {
            "status": "engineering"
            if engineering()
            else "reviewed"
            if files
            else "pending",
            "clips": {k: s.sha(v.read_bytes()) for k, v in files.items()},
        }

    @app.get("/tamil-preview")
    def preview():
        text = lines()
        page = """<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Tamil listening room</title>
        <style>body{max-width:49rem;margin:6vh auto;padding:0 5%;color:#22372f;background:#fcf8eb;font:17px/1.65 system-ui}h1{font:2.6rem Georgia}article{border-top:1px solid #cfc9b2;padding:14px 0}b{color:#16644b}audio{width:100%}p[lang]{font-size:1.18rem}</style>
        <small>TECH PHANTOMS &nbsp; / &nbsp; FICTIONAL CASE</small><h1>Tamil listening room</h1><p>Compare the same question and plan excerpt. Listen for the circle, the evening meal and one whole tablet. These samples are for review only.</p>"""
        page += '<p lang="ta">' + escape(sample_text()) + "</p>"
        for name in ("A", "B", *text):
            path = preview_file(name)
            page += (
                "<article><b>"
                + ("Voice " + name if name in ("A", "B") else name.capitalize())
                + "</b>"
            )
            if name in text:
                page += '<p lang="ta">' + escape(text[name]) + "</p>"
            if path:
                page += f'<audio controls preload="none" src="/tamil-preview/{name}?v={s.sha(path.read_bytes())}"></audio> Audio by ElevenLabs · non-commercial demonstration'
            else:
                page += (
                    " · Awaiting sample" if name in ("A", "B") else " · Draft wording"
                )
            page += "</article>"
        return HTMLResponse(page + "</html>", headers={"Cache-Control": "no-store"})

    @app.get("/tamil-preview/{name}")
    def play(name: str, v: str | None = None):
        path = preview_file(name)
        if not path:
            raise HTTPException(404)
        from fastapi import Response

        content = path.read_bytes()
        if v is not None and s.sha(content) != v:
            raise HTTPException(
                410, "This recording has changed. Check the released version."
            )
        return Response(
            content, media_type="audio/mpeg", headers={"Cache-Control": "no-store"}
        )


def sample_text():
    return lines()["pack"] + " " + lines()["guide"].rsplit(". ", 1)[0] + "."


def preview_file(name):
    if name not in ("A", "B", *lines()):
        return None
    folder = s.HOME / "voice-review"
    meta = folder / (name + ".json")
    path = folder / (name + ".mp3")
    if not meta.exists() or not path.exists():
        return None
    info = json.loads(meta.read_bytes())
    text = sample_text() if name in ("A", "B") else lines()[name]
    if info["scriptHash"] != s.sha(text.encode()) or info["audio"] != s.sha(
        path.read_bytes()
    ):
        return None
    return path

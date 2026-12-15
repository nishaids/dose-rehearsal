import io, json, os, secrets, time, uuid, wave
from datetime import date
from pathlib import Path
from typing import Literal
from fastapi import FastAPI, Request, Response, Depends, HTTPException, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware
from pydantic import Field
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")
from . import store as s, voice, identity
from .domain import Draft, Strict, Attempt, check, score
from .bundle import issue, export, media_for, binding, PROMPTS

s.setup()
app = FastAPI(title="Dose Rehearsal · fictional counter", docs_url=None, redoc_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=[x.strip() for x in os.getenv(
    "DOSE_ALLOWED_HOSTS", "127.0.0.1,localhost,testserver,10.0.2.2"
).split(",") if x.strip()])


@app.middleware("http")
async def guard(request, call_next):
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        origin = request.headers.get("origin")
        if request.headers.get("x-dose-action") != "local" or (
            origin and origin != str(request.base_url).rstrip("/")
        ):
            return JSONResponse({"detail": "Open the local workstation"}, 403)
        if int(request.headers.get("content-length", "0")) > 9_000_000:
            return JSONResponse({"detail": "File too large"}, 413)
    r = await call_next(request)
    r.headers["X-Content-Type-Options"] = "nosniff"
    r.headers["X-Frame-Options"] = "DENY"
    if request.url.path.startswith(("/api", "/demo-voice", "/tamil-preview")):
        r.headers["Cache-Control"] = "no-store"
    return r


class Login(Strict):
    email: str = Field(max_length=254)
    password: str = Field(max_length=200)


def actor(request: Request):
    user = identity.session(request.cookies.get("dose", ""), "admin")
    return {**user, "name": user["email"], "role": "admin"}


def staff(u=Depends(actor)):
    if u["role"] != "admin":
        raise HTTPException(403, "Administrator access required")
    return u


@app.post("/api/admin/login")
def login(p: Login, response: Response):
    u = identity.admin_login(p.email, p.password)
    t = identity.create_session(u["_id"], "admin")
    response.set_cookie("dose", t, httponly=True, secure=os.getenv("COOKIE_SECURE", "0") == "1",
                        samesite="strict", max_age=28800)
    return {"role": "admin"}


@app.post("/api/logout")
def logout(request: Request, response: Response):
    identity.revoke(request.cookies.get("dose", ""))
    response.delete_cookie("dose")
    return {"ok": True}


class GoogleLogin(Strict):
    id_token: str = Field(min_length=20, max_length=10000)


@app.post("/api/mobile/oauth/google")
def mobile_google_login(p: GoogleLogin):
    user, token = identity.google_login(p.id_token)
    return {"accessToken": token, "tokenType": "Bearer", "user": {
        "id": str(user["_id"]), "email": user["email"], "name": user.get("name", ""),
        "picture": user.get("picture"), "role": "user"}}


@app.get("/api/mobile/me")
def mobile_me(request: Request):
    auth = request.headers.get("authorization", "")
    token = auth[7:] if auth.lower().startswith("bearer ") else ""
    user = identity.session(token, "mobile")
    return {"id": str(user["_id"]), "email": user["email"], "name": user.get("name", ""),
            "picture": user.get("picture"), "role": "user"}


@app.post("/api/mobile/logout")
def mobile_logout(request: Request):
    auth = request.headers.get("authorization", "")
    identity.revoke(auth[7:] if auth.lower().startswith("bearer ") else "")
    return {"ok": True}


def case(c, cid, u, version=None):
    r = c.execute(
        "select * from cases where id=? and clinic=?", (cid, u["clinic"])
    ).fetchone()
    if not r:
        raise HTTPException(404, "Case unavailable")
    if version is not None and r["version"] != version:
        raise HTTPException(409, "Draft changed. Reload the saved version.")
    return r


@app.get("/api/me")
def me(u=Depends(actor)):
    with s.db() as c:
        cid = c.execute(
            "select id from cases where clinic=?", (u["clinic"],)
        ).fetchone()[0]
    return {"name": u["name"], "email": u["email"], "role": "admin", "caseId": cid}


@app.get("/api/cases/{cid}")
def view(cid: str, u=Depends(staff)):
    with s.db() as c:
        r = case(c, cid, u)
        d = Draft.model_validate_json(r["draft"])
        recorded = {
            x["name"]: x["hash"]
            for x in c.execute("select name,hash from prompts where case_id=?", (cid,))
        }
        recorded["guide"] = d.audio
        hist = [
            dict(x)
            for x in c.execute(
                "select rev,actor,at,snapshot,json_extract(manifest,'$.status') as status from revisions where case_id=? order by rev desc",
                (cid,),
            )
        ]
    return {
        "id": cid,
        "version": r["version"],
        "draft": d,
        "reviewed": bool(r["review"]),
        "scripts": voice.lines(),
        "missingAudio": []
        if voice.engineering()
        else [
            k
            for k in voice.lines()
            if not recorded.get(k) or voice.legacy(k, recorded[k])
        ],
        "checks": check(d),
        "history": hist,
    }


class Version(Strict):
    version: int


class Edit(Version):
    draft: Draft


@app.put("/api/cases/{cid}")
def edit(cid: str, p: Edit, u=Depends(staff)):
    with s.db(True) as c:
        r = case(c, cid, u, p.version)
        old = Draft.model_validate_json(r["draft"])
        if (
            (old.doctor, old.pharmacist) != (p.draft.doctor, p.draft.pharmacist)
            and old.clarification
            and old.clarification == p.draft.clarification
        ):
            p.draft.clarification = ""
            p.draft.clarified_by = ""
        if p.draft.audio != old.audio:
            raise HTTPException(422, "Import audio through the audio action")
        c.execute(
            "update cases set draft=?,review=NULL,version=version+1 where id=?",
            (p.draft.model_dump_json(), cid),
        )
        s.audit(
            c,
            cid,
            u["name"],
            "edit",
            {
                "before": old.model_dump(mode="json"),
                "after": p.draft.model_dump(mode="json"),
            },
        )
    return {"ok": True}


@app.get("/api/cases/{cid}/audio")
def audio(cid: str, u=Depends(staff)):
    with s.db() as c:
        d = Draft.model_validate_json(case(c, cid, u)["draft"])
    if not voice.engineering() and voice.legacy("guide", d.audio):
        raise HTTPException(404, "Record or import the guide")
    return FileResponse(
        s.HOME / "media" / d.audio,
        media_type="audio/mpeg"
        if (s.HOME / "media" / d.audio).read_bytes()[:4] != b"RIFF"
        else "audio/wav",
    )


@app.post("/api/cases/{cid}/audio")
def audio_upload(
    cid: str,
    version: int,
    file: UploadFile,
    consent: bool,
    prompt: str = "guide",
    u=Depends(staff),
):
    if prompt != "guide" and prompt not in PROMPTS:
        raise HTTPException(422, "Unknown prompt")
    if not consent:
        raise HTTPException(422, "Speaker consent required")
    b = file.file.read(8_000_001)
    try:
        if len(b) > 8_000_000:
            raise ValueError()
        with wave.open(io.BytesIO(b)) as w:
            if (
                w.getnchannels() not in (1, 2)
                or w.getnframes() < 100
                or w.getframerate()
                not in (8000, 11025, 16000, 22050, 24000, 32000, 44100, 48000)
                or w.getsampwidth() != 2
                or w.getnframes() / w.getframerate()
                > (7 if prompt == "reminder" else 120)
                or len(w.readframes(w.getnframes()))
                != w.getnframes() * w.getnchannels() * w.getsampwidth()
            ):
                raise ValueError()
    except (ValueError, EOFError, wave.Error):
        raise HTTPException(
            422,
            "Import a complete 16-bit PCM WAV, up to 7 seconds for a reminder or two minutes for other cues",
        )
    with s.db(True) as c:
        r = case(c, cid, u, version)
        d = Draft.model_validate_json(r["draft"])
        clip = s.blob(b)
        if prompt == "guide":
            d.audio = clip
            c.execute(
                "insert or replace into narration values(?,?,?)",
                (cid, clip, binding(d)),
            )
        else:
            c.execute(
                "insert or replace into prompts values(?,?,?)", (cid, prompt, clip)
            )
        c.execute(
            "update cases set draft=?,review=NULL,version=version+1 where id=?",
            (d.model_dump_json(), cid),
        )
        s.audit(
            c,
            cid,
            u["name"],
            "consented local recording",
            {"sha": clip, "prompt": prompt, "script": d.script},
        )
    return {"ok": True}


@app.get("/api/cases/{cid}/prompt/{prompt}")
def cue(cid: str, prompt: str, u=Depends(staff)):
    if prompt not in PROMPTS:
        raise HTTPException(404)
    with s.db() as c:
        case(c, cid, u)
        row = c.execute(
            "select hash from prompts where case_id=? and name=?", (cid, prompt)
        ).fetchone()
    if not voice.engineering() and (not row or voice.legacy(prompt, row[0])):
        raise HTTPException(404, "Record or import this prompt")
    return FileResponse(
        s.HOME / "media" / row[0] if row else s.FIX / (prompt + ".wav"),
        media_type="audio/wav",
    )


class Review(Version):
    heard: Literal[True]
    fluent: Literal[True]
    fields: Literal[True]
    audio: str


@app.post("/api/cases/{cid}/review")
def review(cid: str, p: Review, u=Depends(staff)):
    with s.db(True) as c:
        r = case(c, cid, u, p.version)
        d = Draft.model_validate_json(r["draft"])
        issues = check(d)["issues"]
        if d.audio == s.sha((s.FIX / "guide.wav").read_bytes()) and (
            d.amount,
            d.time,
            d.food,
            d.script,
        ) != (
            1,
            "evening",
            "after",
            json.loads((s.FIX / "scripts.json").read_bytes())["guide"],
        ):
            issues.append("Import or generate a matching narration")
        if (
            d.audio != s.sha((s.FIX / "guide.wav").read_bytes())
            and not c.execute(
                "select 1 from narration where case_id=? and hash=? and binding=?",
                (cid, d.audio, binding(d)),
            ).fetchone()
        ):
            issues.append(
                "Narration no longer matches this plan. Replace or rebind it."
            )
        try:
            media = media_for(c, cid, d)
        except ValueError as e:
            raise HTTPException(422, str(e))
        if issues or p.audio != d.audio:
            raise HTTPException(422, issues or "Audio changed")
        c.execute(
            "update cases set version=version+1,review=? where id=?",
            (
                json.dumps(
                    {"by": u["name"], "sha": d.audio, "media": media, "at": time.time()}
                ),
                cid,
            ),
        )
        s.audit(c, cid, u["name"], "review", p.model_dump())
    return {"ok": True}


def publish(cid, p, u, withdraw):
    with s.db(True) as c:
        r = case(c, cid, u, p.version)
        try:
            return issue(c, r, u["name"], withdraw)
        except ValueError as e:
            raise HTTPException(422, str(e))


@app.post("/api/cases/{cid}/approve")
def approve(cid: str, p: Version, u=Depends(staff)):
    return publish(cid, p, u, False)


@app.post("/api/cases/{cid}/withdraw")
def withdraw(cid: str, p: Version, u=Depends(staff)):
    return publish(cid, p, u, True)


@app.get("/api/cases/{cid}/bundle/{rev}")
def bundle(cid: str, rev: int, u=Depends(staff)):
    with s.db() as c:
        case(c, cid, u)
        r = c.execute(
            "select * from revisions where case_id=? and rev=?", (cid, rev)
        ).fetchone()
        if not r:
            raise HTTPException(404, "Revision unavailable")
        return Response(
            export(r),
            media_type="application/zip",
            headers={
                "Content-Disposition": f'attachment; filename="Meena-r{rev}.dose"'
            },
        )


class Summary(Strict):
    id: uuid.UUID
    caseId: uuid.UUID
    revision: int
    role: Literal["patient", "caregiver"]
    consent: bool = False
    practiceDate: date
    attempts: list[Attempt] = Field(max_length=32)
    help: list[Literal["unsure", "old_plan", "missing_pack", "cost", "staff"]] = Field(
        max_length=32
    )
    reopened24h: bool = False


@app.post("/api/results")
def receive(p: Summary, u=Depends(staff)):
    if p.role == "caregiver" and not p.consent:
        raise HTTPException(422, "Caregiver consent required")
    with s.db(True) as c:
        case(c, str(p.caseId), u)
        r = c.execute(
            "select manifest from revisions where case_id=? and rev=?",
            (str(p.caseId), p.revision),
        ).fetchone()
        if not r:
            raise HTTPException(422, "Unknown revision")
        plan = json.loads(r[0])
        day = p.practiceDate.isoformat()
        if (
            plan["status"] != "active"
            or (plan["start"] and day < plan["start"])
            or (plan["end"] and day > plan["end"])
        ):
            raise HTTPException(422, "Outside the approved schedule")
        out = p.model_dump(mode="json")
        out["scores"] = [score(plan, a.choice, a.amount, a.time) for a in p.attempts]
        data = s.canon(out).decode()
        old = c.execute("select data from results where id=?", (str(p.id),)).fetchone()
        if old and old[0] != data:
            raise HTTPException(
                409, "Session ID already returned with different answers"
            )
        c.execute(
            "insert or ignore into results values(?,?,?,?,?)",
            (str(p.id), str(p.caseId), p.revision, data, time.time()),
        )
    return {"duplicate": bool(old), "scores": out["scores"]}


@app.get("/api/cases/{cid}/revision-audio/{rev}")
def revision_audio(cid: str, rev: int, prompt: str = "guide", u=Depends(staff)):
    if prompt not in PROMPTS and prompt != "guide":
        raise HTTPException(404)
    with s.db() as c:
        case(c, cid, u)
        r = c.execute(
            "select manifest from revisions where case_id=? and rev=?", (cid, rev)
        ).fetchone()
        if not r:
            raise HTTPException(404, "Revision unavailable")
        plan = json.loads(r[0])
        if plan["status"] != "active":
            raise HTTPException(410, "Withdrawn")
        file = (
            s.HOME
            / "media"
            / (
                plan["audioSha256"]
                if prompt == "guide"
                else plan["media"][prompt + ".wav"]
            )
        )
        return FileResponse(
            file,
            media_type="audio/wav"
            if file.read_bytes()[:4] == b"RIFF"
            else "audio/mpeg",
        )


from .operations import install

install(app, staff, case)
from .prescription_routes import install as install_prescriptions

install_prescriptions(app, staff)
web = s.ROOT / "frontend/web/dist"
if web.exists():
    app.mount("/", StaticFiles(directory=web, html=True), name="workstation")

import io, json, os, secrets, time, uuid, wave
from datetime import date
from contextlib import contextmanager
from typing import Literal
from fastapi import FastAPI, Request, Response, Depends, HTTPException, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError
from starlette.middleware.trustedhost import TrustedHostMiddleware
from pydantic import Field
from . import store as s, voice, returns, patients, professionals, product, documents, pack_capture
from .domain import Draft, Strict, Attempt, blocking, check, score
from .bundle import (
    issue,
    pointer,
    export,
    media_for,
    binding,
    PROMPTS,
    matches,
    review_seal,
    verified_media,
)

s.setup()
app = FastAPI(
    title="Dose Rehearsal · fictional counter",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.add_middleware(
    TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost", "testserver"]
)


@app.exception_handler(RequestValidationError)
async def invalid_request(_, exc):
    # FastAPI defaults include rejected input, which can include passwords or documents.
    return JSONResponse(
        {"detail": "Invalid request. Check required fields and data types."}, 422
    )


@app.middleware("http")
async def guard(request, call_next):
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        origin = request.headers.get("origin")
        if request.headers.get("x-dose-action") != "local" or (
            origin and origin != str(request.base_url).rstrip("/")
        ):
            return JSONResponse({"detail": "Open the local workstation"}, 403)
        size = request.headers.get("content-length", "")
        if any(x in request.url.path for x in ("/documents","/pack-views")) and (not size.isdigit() or request.headers.get("transfer-encoding")):
            return JSONResponse({"detail": "Document length required"}, 411)
        if size and (not size.isdigit() or len(size) > 9 or int(size) > 9_000_000):
            return JSONResponse({"detail": "File too large"}, 413)
    r = await call_next(request)
    r.headers["X-Content-Type-Options"] = "nosniff"
    r.headers["X-Frame-Options"] = "DENY"
    if request.url.path.startswith(("/api", "/demo-voice", "/tamil-preview")):
        r.headers["Cache-Control"] = "no-store"
    return r


class Login(Strict):
    name: str = Field(max_length=80)
    password: str = Field(max_length=200)


def actor(request: Request):
    with s.db() as c:
        r = c.execute(
            "select users.name,users.role,users.clinic,sessions.token from sessions join users on users.name=sessions.user where token=? and expires>?",
            (s.sha(request.cookies.get("dose", "").encode()), time.time()),
        ).fetchone()
    if not r:
        raise HTTPException(401, "Sign in at the counter")
    return dict(r)


def active_member(c, user):
    return not c.execute(
        """SELECT 1 FROM professionals WHERE account=? AND
        (state!='simulation' OR valid_until<=? OR clinic<>?)""",
        (user["name"], time.time(), user["clinic"]),
    ).fetchone()


@contextmanager
def authorized_write(user):
    # Acquire SQLite's write lock before the final authorization decision.
    with s.db(True) as c:
        if not c.execute(
            """SELECT 1 FROM sessions s JOIN users u ON u.name=s.user
            WHERE s.token=? AND s.expires>? AND u.name=? AND u.role=? AND u.clinic=?""",
            (user["token"], time.time(), user["name"], user["role"], user["clinic"]),
        ).fetchone():
            raise HTTPException(401, "Session ended. Sign in again.")
        if not active_member(c, user):
            raise HTTPException(403, "Staff membership unavailable")
        yield c


def staff(u=Depends(actor)):
    if u["role"] != "staff":
        raise HTTPException(403, "Pharmacist access required")
    return u


@app.post("/api/login")
def login(p: Login, response: Response):
    now = time.time()
    with s.db(True) as c:
        u = c.execute("select * from users where name=?", (p.name,)).fetchone()
        principal = u["name"] if u else "*"
        c.execute("DELETE FROM access_limits WHERE expires<=?", (now,))
        limit = c.execute(
            "SELECT failures FROM access_limits WHERE principal=?", (principal,)
        ).fetchone()
        if limit and limit["failures"] >= 5:
            raise HTTPException(429, "Too many attempts. Wait before retrying.")
        candidate = s.passwd(p.password, u["salt"] if u else "00" * 16)
        valid = u and secrets.compare_digest(u["hash"], candidate)
        if valid and not active_member(c, u):
            raise HTTPException(403, "Staff membership unavailable")
        if valid:
            c.execute("DELETE FROM access_limits WHERE principal=?", (principal,))
            c.execute("DELETE FROM sessions WHERE expires<=?", (now,))
            t = secrets.token_urlsafe(32)
            c.execute(
                "INSERT INTO sessions VALUES(?,?,?)",
                (s.sha(t.encode()), p.name, now + 8 * 3600),
            )
        else:
            c.execute(
                "INSERT INTO access_limits VALUES(?,1,?) ON CONFLICT(principal) DO UPDATE SET failures=failures+1",
                (principal, now + 300),
            )
    if not valid:
        raise HTTPException(401, "Check the local credentials")
    response.set_cookie("dose", t, httponly=True, samesite="strict", max_age=28800)
    return {"role": u["role"]}


@app.post("/api/logout")
def logout(request: Request, response: Response):
    with s.db(True) as c:
        c.execute(
            "delete from sessions where token=?",
            (s.sha(request.cookies.get("dose", "").encode()),),
        )
    response.delete_cookie("dose")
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


class Revoke(Strict):
    user: str = Field(min_length=1, max_length=80)
    reason: str = Field(min_length=20, max_length=2000)
    confirmed: Literal[True]


@app.post("/api/sessions/revoke")
def revoke_sessions(p: Revoke, u=Depends(staff)):
    """Drop every session for one staff account and record why."""
    with authorized_write(u) as c:
        target = c.execute(
            "select name,clinic from users where name=?", (p.user,)
        ).fetchone()
        if not target or target["clinic"] != u["clinic"]:
            raise HTTPException(404, "Staff account unavailable")
        count = c.execute("delete from sessions where user=?", (p.user,)).rowcount
        audit_case = c.execute(
            "select id from cases where clinic=? order by created limit 1",
            (u["clinic"],),
        ).fetchone()
        s.audit(
            c,
            audit_case[0] if audit_case else None,
            u["name"],
            "sessions revoked",
            {
                "account": p.user,
                "reason": p.reason.strip(),
                "sessions": count,
            },
        )
    return {"revoked": count}


SECURITY_EVENTS = (
    "edit",
    "review",
    "approve",
    "withdraw",
    "release authorized",
    "device enrolled",
    "device revoked",
    "patient merged",
    "merge requested",
    "product checked",
    "staff intervention",
    "sessions revoked",
    "roster decision",
    "source reconciliation",
    "document verified",
    "source restored",
    "signed practice",
    "signed receipt",
)


@app.get("/api/security/events")
def security_events(u=Depends(staff)):
    """Recent authorisation events for one clinic, without record contents."""
    with s.db() as c:
        rows = c.execute(
            "select event,actor,at from audit where event in (%s) and case_id in (select id from cases where clinic=?) order by at desc limit 100"
            % ",".join("?" for _ in SECURITY_EVENTS),
            (*SECURITY_EVENTS, u["clinic"]),
        ).fetchall()
    return [dict(row) for row in rows]


@app.get("/api/engineering")
def engineering(u=Depends(staff)):
    from .engineering import report
    try:
        return report()
    except (OSError, KeyError, TypeError, ValueError):
        raise HTTPException(503, "Engineering evidence unavailable. Check the local records.")


@app.get("/api/roster")
def roster(u=Depends(actor)):
    with s.db() as c:
        return professionals.roster(c, u)


@app.post("/api/roster/{account}")
def membership(account: str, p: professionals.Decision, u=Depends(actor)):
    with authorized_write(u) as c:
        return professionals.decide(c, u, account, p)


@app.get("/api/me")
def me(u=Depends(actor)):
    with s.db() as c:
        cid = c.execute(
            "select id from cases where clinic=?", (u["clinic"],)
        ).fetchone()[0]
    return {
        "name": u["name"],
        "role": u["role"],
        "caseId": cid if u["role"] == "staff" else None,
        "roster": True,
    }


@app.get("/api/cases/{cid}")
def view(cid: str, u=Depends(staff)):
    with s.db() as c:
        r = case(c, cid, u)
        d = Draft.model_validate_json(r["draft"])
        recorded = {
            x["name"]: x["hash"]
            for x in c.execute("select name,hash from prompts where case_id=?", (cid,))
        }
        matched = matches(c, cid, d)
        reviewed = False
        reviewer = None
        if matched and r["review"]:
            try:
                record = json.loads(r["review"])
                subject = professionals.seal_subject(c, r, record["by"])
                note = (record.get("reconciliation") or {}).get("note", "")
                seal = review_seal(cid, r["version"], d, media_for(c, cid, d, seed=False), note, subject)
                reviewed = record.get("authorization") == subject and record.get("seal") == seal
                if reviewed:
                    reviewer = record["by"]
            except (HTTPException, ValueError, KeyError, TypeError, OSError, AttributeError):
                pass
        recorded["guide"] = d.audio if matched else None
        hist = [
            dict(x)
            for x in c.execute(
                "select rev,actor,at,snapshot,json_extract(manifest,'$.status') as status from revisions where case_id=? order by rev desc",
                (cid,),
            )
        ]
        summary = patient_summary(c, cid, u["clinic"])
        source_document = documents.current(c, cid)
        observed = product.current(c, r)
        capture_required = pack_capture.required(c,cid)
        pack_hold = False
        if hist and hist[0]["status"] == "active":
            latest = c.execute("SELECT manifest FROM revisions WHERE case_id=? AND rev=?", (cid, hist[0]["rev"])).fetchone()
            try:
                product.require_release(c, r, json.loads(latest[0]))
            except HTTPException:
                pack_hold = True
    return {
        "id": cid,
        "version": r["version"],
        "draft": d,
        "reviewed": reviewed,
        "product": observed,
        "captureRequired": capture_required,
        "packHold": pack_hold,
        "reviewer": reviewer,
        "replaceGuide": not matched and not voice.legacy("guide", d.audio),
        "scripts": voice.lines(),
        "missingAudio": []
        if voice.engineering()
        else [
            k
            for k in voice.lines()
            if not recorded.get(k) or voice.legacy(k, recorded[k])
        ],
        "checks": check(d),
        "document": source_document,
        "history": hist,
        "patient": summary,
    }


def patient_summary(c, cid, clinic):
    row = patients.for_case(c, cid)
    if not row or row["clinic"] != clinic:
        return None
    latest = c.execute(
        "select rev from revisions where case_id=? order by rev desc limit 1", (cid,)
    ).fetchone()
    hand = c.execute(
        "select * from handoffs where case_id=? order by at desc, rowid desc limit 1",
        (cid,),
    ).fetchone()
    return {
        "id": row["id"],
        "label": row["label"],
        "secondKind": row["second_kind"],
        "revision": latest["rev"] if latest else None,
        "handoff": None
        if not hand
        else {
            "id": hand["id"],
            "revision": hand["rev"],
            "at": hand["at"],
            "actor": hand["actor"],
            "stale": bool(latest and latest["rev"] != hand["rev"]),
        },
    }


class Version(Strict):
    version: int = Field(strict=True, ge=1)


class Edit(Version):
    draft: Draft


@app.put("/api/cases/{cid}")
def edit(cid: str, p: Edit, u=Depends(staff)):
    with authorized_write(u) as c:
        r = case(c, cid, u, p.version)
        old = Draft.model_validate_json(r["draft"])
        if old.doctor != p.draft.doctor and documents.current(c,cid):
            raise HTTPException(409, "Preserve the verified transcription. Replace the document or record a clarification.")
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


@app.post("/api/cases/{cid}/documents")
def document_preview(cid: str, version: int, fictional: Literal["true"], file: UploadFile, u=Depends(staff)):
    with authorized_write(u) as c:
        r = case(c, cid, u, version)
        professionals.authorize(c, u["name"], u["clinic"], "review")
        if not patients.for_case(c,cid):
            raise HTTPException(409,"Identify this patient before scanning")
    scan = documents.decode(file)
    with authorized_write(u) as c:
        r = case(c, cid, u, version)
        professionals.authorize(c, u["name"], u["clinic"], "review")
        scan["expires"] = int(time.time()) + 600
        return {"scan": scan, "signature": documents.signature(scan, r, u)}


@app.post("/api/cases/{cid}/documents/confirm")
def document_confirm(cid: str, p: documents.Confirmation, u=Depends(staff)):
    with authorized_write(u) as c:
        r = case(c, cid, u, p.version)
        professionals.authorize(c, u["name"], u["clinic"], "review")
        return documents.apply(c,r,u,p)


@app.post("/api/cases/{cid}/restore-source")
def restore_source(cid: str, p: Version, u=Depends(staff)):
    """Drop the clarification so the recorded source text is the plan again."""
    with authorized_write(u) as c:
        r = case(c, cid, u, p.version)
        professionals.authorize(c, u["name"], u["clinic"], "review")
        d = Draft.model_validate_json(r["draft"])
        if not d.clarification:
            raise HTTPException(422, "No clarification is recorded")
        dropped = {"clarification": d.clarification, "by": d.clarified_by}
        d.clarification = ""
        d.clarified_by = ""
        c.execute(
            "update cases set draft=?,review=NULL,version=version+1 where id=?",
            (d.model_dump_json(), cid),
        )
        s.audit(c, cid, u["name"], "source restored", dropped)
    return {"ok": True}


@app.get("/api/cases/{cid}/audio")
def audio(cid: str, u=Depends(staff)):
    with s.db() as c:
        d = Draft.model_validate_json(case(c, cid, u)["draft"])
        if not matches(c, cid, d):
            raise HTTPException(404, "Replace the guide for this saved plan")
    if not voice.engineering() and voice.legacy("guide", d.audio):
        raise HTTPException(404, "Record or import the guide")
    return play_verified(d.audio)


def play_verified(digest):
    try:
        data = verified_media(digest)
    except ValueError as exc:
        raise HTTPException(422, str(exc))
    return Response(
        data, media_type="audio/wav" if data[:4] == b"RIFF" else "audio/mpeg"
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
    with authorized_write(u) as c:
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
    return (
        play_verified(row[0])
        if row
        else FileResponse(s.FIX / (prompt + ".wav"), media_type="audio/wav")
    )


@app.post("/api/cases/{cid}/pack-views")
def capture_pack(cid: str, version: int, front: UploadFile, back: UploadFile,
                 label: UploadFile, fictional: Literal["true"], u=Depends(staff)):
    with authorized_write(u) as c:
        case(c,cid,u,version)
        professionals.authorize(c,u["name"],u["clinic"],"review")
    try:
        details = pack_capture.Label.model_validate_json(label.file.read(2049),strict=True)
    except ValueError:
        raise HTTPException(422,"Check the code, batch, expiry and confirmation")
    pair = (pack_capture.photo(front), pack_capture.photo(back))
    with authorized_write(u) as c:
        row = case(c,cid,u,version)
        professionals.authorize(c,u["name"],u["clinic"],"review")
        views = pack_capture.store_views(*pair,details)
        observed = product.compare(row,details.code)
        end = Draft.model_validate_json(row["draft"]).end
        pack_capture.assess(observed, views, end)
        s.audit(c,cid,u["name"],"pack capture required",{"version":version})
        s.audit(c,cid,u["name"],"product checked",observed)
        c.execute("UPDATE cases SET review=NULL,version=version+1 WHERE id=?", (cid,))
        return observed["comparison"]


@app.get("/api/cases/{cid}/pack-views/{side}")
def pack_view(cid: str, side: Literal["front","back"], version:int, u=Depends(staff)):
    with s.db() as c:
        obs=product.current(c,case(c,cid,u,version))
        if not obs or "views" not in obs:
            raise HTTPException(404,"Retake both pack photos")
        return Response(verified_media(obs["views"][side]),media_type="image/jpeg")


@app.post("/api/cases/{cid}/product")
def inspect_pack(cid: str, p: product.Observation, u=Depends(staff)):
    with authorized_write(u) as c:
        row = case(c, cid, u, p.version)
        professionals.authorize(c, u["name"], u["clinic"], "review")
        if pack_capture.required(c,cid):
            raise HTTPException(409,"This case requires both pack views. Retake the photos.")
        observation = product.compare(row, p.code)
        s.audit(c, cid, u["name"], "product checked", observation)
        c.execute("UPDATE cases SET review=NULL,version=version+1 WHERE id=?", (cid,))
        return observation["comparison"]


class Review(Version):
    heard: Literal[True]
    fluent: Literal[True]
    fields: Literal[True]
    audio: str
    reconcile: str = Field(default="", max_length=2000)


@app.post("/api/cases/{cid}/review")
def review(cid: str, p: Review, u=Depends(staff)):
    with authorized_write(u) as c:
        r = case(c, cid, u, p.version)
        d = Draft.model_validate_json(r["draft"])
        authorization = professionals.seal_subject(c, r, u["name"])
        note = p.reconcile.strip()
        diff = check(d)["sourceDiff"]
        if diff and len(note) < 20:
            raise HTTPException(
                422,
                "Record why each changed source fact is replaced: "
                + "; ".join(
                    item["field"]
                    + " "
                    + str(item["source"])
                    + " -> "
                    + str(item["clarification"])
                    for item in diff
                ),
            )
        issues, _ = blocking(d, {"facts": diff} if diff else None)
        if not matches(c, cid, d):
            issues.append(
                "Narration no longer matches this plan. Replace or rebind it."
            )
        try:
            media = media_for(c, cid, d)
        except ValueError as e:
            raise HTTPException(422, str(e))
        if issues or p.audio != d.audio:
            raise HTTPException(422, issues or "Audio changed")
        record = {
            "by": u["name"],
            "authorization": authorization,
            "sha": d.audio,
            "media": media,
            "at": time.time(),
            "seal": review_seal(
                cid, r["version"] + 1, d, media, note if diff else "", authorization
            ),
        }
        if diff:
            record["reconciliation"] = {
                "facts": diff,
                "note": note,
                "by": u["name"],
                "at": time.time(),
            }
            s.audit(
                c,
                cid,
                u["name"],
                "source reconciliation",
                record["reconciliation"],
            )
        c.execute(
            "update cases set version=version+1,review=? where id=?",
            (json.dumps(record), cid),
        )
        s.audit(c, cid, u["name"], "review", p.model_dump())
    return {"ok": True}


def publish(cid, p, u, withdraw):
    with authorized_write(u) as c:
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
        source = case(c, cid, u)
        r = c.execute(
            "select * from revisions where case_id=? and rev=?", (cid, rev)
        ).fetchone()
        if not r:
            raise HTTPException(404, "Revision unavailable")
        professionals.authorize(c, u["name"], u["clinic"], "issue")
        latest = c.execute(
            "select max(rev) from revisions where case_id=?", (cid,)
        ).fetchone()[0]
        if rev != latest:
            raise HTTPException(
                409, "Superseded version. Use read-only history for audit."
            )
        plan = json.loads(r["manifest"])
        if plan["status"] == "active":
            product.require_release(c, source, plan)
            if not c.execute(
                """SELECT 1 FROM handoffs h JOIN cases a ON a.id=h.case_id
                  WHERE h.case_id=? AND h.patient_id=a.patient_id AND h.clinic=a.clinic
                  AND h.rev=? AND h.manifest=? AND h.patient_id=?""",
                (cid, rev, s.sha(r["manifest"]), plan.get("patient")),
            ).fetchone():
                raise HTTPException(
                    409,
                    "Verify the patient and freeze the latest handoff before download.",
                )
        try:
            content = export(r)
        except ValueError as e:
            raise HTTPException(422, str(e))
        return Response(
            content,
            media_type="application/zip",
            headers={
                "Content-Disposition": f'attachment; filename="Meena-r{rev}.dose"'
            },
        )


class Summary(Strict):
    id: uuid.UUID
    caseId: uuid.UUID
    revision: int = Field(strict=True, ge=1, le=2147483647)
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
    with authorized_write(u) as c:
        return {**save_session(c, p, u), "verified": False}


def save_session(c, p, u):
    if p.role == "caregiver" and not p.consent:
        raise HTTPException(422, "Caregiver consent required")
    case(c, str(p.caseId), u)
    r = c.execute(
        "select manifest from revisions where case_id=? and rev=?",
        (str(p.caseId), p.revision),
    ).fetchone()
    if not r:
        raise HTTPException(422, "Unknown revision")
    plan = json.loads(r[0])
    if plan.get("caseId") != str(p.caseId):
        raise HTTPException(422, "Revision belongs to another case")
    try:
        patients.check_package(c, str(p.caseId), plan)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    day = p.practiceDate.isoformat()
    if (
        plan["status"] != "active"
        or (plan["start"] and day < plan["start"])
        or (plan["end"] and day > plan["end"])
    ):
        raise HTTPException(422, "Outside the approved schedule")
    out = p.model_dump(mode="json")
    out["scores"] = [score(plan, a.choice, a.amount, a.time) for a in p.attempts]
    mark = pointer(c, str(p.caseId), p.revision)
    out["superseded"] = mark["state"] != "current"
    out["latestRevision"] = mark["latest"]
    data = s.canon(out).decode()
    old = c.execute("select data from results where id=?", (str(p.id),)).fetchone()
    if old and old[0] != data:
        raise HTTPException(409, "Session ID already returned with different answers")
    c.execute(
        "insert or ignore into results values(?,?,?,?,?)",
        (str(p.id), str(p.caseId), p.revision, data, time.time()),
    )
    return {"duplicate": bool(old), "scores": out["scores"]}


@app.get("/api/cases/{cid}/alignment")
def alignment(cid: str, u=Depends(staff)):
    """Compare the latest signed revision with the receipts phones returned."""
    with s.db() as c:
        case(c, cid, u)
        latest = c.execute(
            "select rev,manifest from revisions where case_id=? order by rev desc limit 1",
            (cid,),
        ).fetchone()
        seen = set()
        receipts = []
        for row in c.execute(
            "select fingerprint,rev,received_at from device_returns where case_id=? and kind='receipt' order by received_at desc",
            (cid,),
        ):
            if row["fingerprint"] in seen:
                continue
            seen.add(row["fingerprint"])
            receipts.append(
                {
                    "revision": row["rev"],
                    "receivedAt": row["received_at"],
                    "stale": bool(latest and row["rev"] != latest["rev"]),
                }
            )
    return {
        "latest": latest["rev"] if latest else None,
        "status": json.loads(latest["manifest"])["status"] if latest else None,
        "receipts": receipts,
        "staleReceipts": sum(x["stale"] for x in receipts),
    }


@app.get("/api/patients")
def patient_list(u=Depends(staff)):
    with s.db() as c:
        return [
            {"id": row["id"], "label": row["label"], "secondKind": row["second_kind"]}
            for row in patients.rows(c, u["clinic"])
        ]


class Identity(Strict):
    name: str = Field(min_length=1, max_length=120)
    second: str = Field(min_length=1, max_length=120)


@app.post("/api/patients/check")
def patient_check(p: Identity, u=Depends(staff)):
    with s.db() as c:
        return {"duplicates": patients.duplicates(c, u["clinic"], p.name, p.second)}


class Merge(Identity):
    source_name: str = Field(min_length=1, max_length=120)
    stage: Literal["request", "confirm"]
    into: uuid.UUID
    source_label: str = Field(min_length=1, max_length=80)
    reason: str = Field(min_length=20, max_length=2000)
    confirmed: Literal[True]


@app.post("/api/patients/{patient_id}/merge")
def merge_patient(patient_id: str, p: Merge, u=Depends(staff)):
    """Merge one duplicate into another under supervision, with both identities checked."""
    with authorized_write(u) as c:
        source = c.execute(
            "select * from patients where id=? and clinic=?", (patient_id, u["clinic"])
        ).fetchone()
        if not source:
            raise HTTPException(404, "Patient unavailable")
        target = c.execute(
            "select * from patients where id=? and clinic=?",
            (str(p.into), u["clinic"]),
        ).fetchone()
        if not target:
            raise HTTPException(404, "Surviving patient unavailable")
        if target["id"] == source["id"]:
            raise HTTPException(422, "Choose two different patient records")
        if not secrets.compare_digest(p.source_label.strip().encode(), source["label"].encode()):
            raise HTTPException(
                409, "The source label does not match. Check the record again."
            )
        if not patients.matches(target, p.name, p.second):
            raise HTTPException(
                422, "Both identifiers of the surviving patient must match"
            )
        if c.execute(
            "select 1 from revisions join cases on cases.id=revisions.case_id where cases.patient_id=? limit 1",
            (source["id"],),
        ).fetchone():
            raise HTTPException(
                409, "Withdraw and archive the source plan before merging records"
            )
        if (source["second_kind"] != "hospital number"
            or target["second_kind"] != source["second_kind"]
            or not patients.matches(source, p.source_name, p.second)):
            raise HTTPException(422, "Check both names and the shared hospital number")
        linked = c.execute(
            "SELECT id,clinic,version,patient_id FROM cases WHERE patient_id IN (?,?) ORDER BY id",
            (source["id"], target["id"]),
        ).fetchall()
        if any(row["clinic"] != u["clinic"] for row in linked):
            raise HTTPException(409, "Inconsistent clinic binding")
        if any(c.execute("SELECT 1 FROM " + table + " WHERE patient_id=?", (source["id"],)).fetchone()
               for table in ("devices", "handoffs")):
            raise HTTPException(409, "Device or release exists. Keep the records separate.")
        audit_target = next((x["id"] for x in linked if x["patient_id"] == target["id"]), None)
        if audit_target is None:
            raise HTTPException(409, "No surviving case to audit")
        snapshot = s.sha(s.canon([dict(source), dict(target), [dict(x) for x in linked]]))
        if p.stage == "request":
            reviewer = professionals.authorize(c, u["name"], u["clinic"], "review")
            s.audit(c, audit_target, u["name"], "merge requested",
                    dict(sourceId=source["id"], intoId=target["id"], snapshot=snapshot,
                         reviewer=reviewer, reason=p.reason))
            return {"requested": True, "merged": False}
        issuer = professionals.authorize(c, u["name"], u["clinic"], "issue")
        proposal = c.execute(
            """SELECT * FROM audit WHERE event='merge requested' AND case_id=?
            AND json_extract(data,'$.sourceId')=? ORDER BY id DESC LIMIT 1""",
            (audit_target, source["id"]),
        ).fetchone()
        if not proposal or not 0 <= time.time() - proposal["at"] <= 600:
            raise HTTPException(409, "Request an independent check within ten minutes")
        prior = json.loads(proposal["data"])
        reviewer = professionals.authorize(c, proposal["actor"], u["clinic"], "review")
        if reviewer["subject"] == issuer["subject"]:
            raise HTTPException(403, "A different staff member must confirm")
        if prior["snapshot"] != snapshot or prior["reviewer"] != reviewer:
            raise HTTPException(409, "Records or staff changed. Request a new check.")
        cases = c.execute(
            "update cases set patient_id=?,version=version+1,review=NULL where patient_id=? AND clinic=?",
            (target["id"], source["id"], u["clinic"]),
        ).rowcount
        devices = handoffs = 0
        c.execute("delete from patients where id=?", (source["id"],))
        audit_case = c.execute(
            "select id from cases where patient_id=? order by created limit 1",
            (target["id"],),
        ).fetchone()
        s.audit(
            c,
            audit_case[0] if audit_case else None,
            u["name"],
            "patient merged",
            {
                "source": source["label"],
                "sourceId": source["id"],
                "requestId": proposal["id"],
                "reviewer": proposal["actor"],
                "into": target["label"],
                "intoId": target["id"],
                "reason": p.reason.strip(),
                "cases": cases,
                "devices": devices,
                "handoffs": handoffs,
            },
        )
    return {
        "merged": True,
        "into": target["label"],
        "cases": cases,
        "devices": devices,
        "handoffs": handoffs,
    }


class Release(Identity):
    version: int = Field(strict=True, ge=1)
    patient: uuid.UUID
    confirmed: Literal[True]


@app.post("/api/cases/{cid}/release")
def release(cid: str, p: Release, u=Depends(staff)):
    """Freeze the issued plan against two identifiers before staff hand it over."""
    with authorized_write(u) as c:
        r = case(c, cid, u, p.version)
        row = patients.for_case(c, cid)
        if not row:
            raise HTTPException(409, "Bind the patient before release")
        if row["id"] != str(p.patient):
            raise HTTPException(
                409, "Patient context changed. Check the patient and confirm again."
            )
        clash = patients.duplicates(c, u["clinic"], p.name, p.second, exclude=row["id"])
        if clash:
            raise HTTPException(
                409,
                "Similar patient record exists. Resolve duplicates in person: "
                + "; ".join(x["label"] + " — " + x["reason"] for x in clash),
            )
        if not patients.matches(row, p.name, p.second):
            raise HTTPException(
                422, "Both patient identifiers must match before release"
            )
        latest = c.execute(
            "select rev,manifest from revisions where case_id=? order by rev desc limit 1",
            (cid,),
        ).fetchone()
        if not latest or json.loads(latest["manifest"])["status"] != "active":
            raise HTTPException(422, "Issue a reviewed active plan before release")
        professionals.authorize(c, u["name"], u["clinic"], "issue")
        if json.loads(latest["manifest"]).get("patient") != row["id"]:
            raise HTTPException(
                409, "The signed patient has changed. Issue a new reviewed revision."
            )
        product.require_release(c, r, json.loads(latest["manifest"]))
        manifest = s.sha(latest["manifest"])
        snapshot = json.dumps(
            {
                "caseId": cid,
                "patientId": row["id"],
                "patientLabel": row["label"],
                "clinic": u["clinic"],
                "revision": latest["rev"],
                "manifest": manifest,
                "status": "active",
                "zone": "Asia/Kolkata",
                "identifiers": ["full name", row["second_kind"]],
            },
            sort_keys=True,
        )
        prior = c.execute(
            "select 1 from handoffs where case_id=? and rev=?", (cid, latest["rev"])
        ).fetchone()
        c.execute(
            "insert or ignore into handoffs values(?,?,?,?,?,?,?,?,?)",
            (
                str(uuid.uuid4()),
                cid,
                row["id"],
                u["clinic"],
                latest["rev"],
                manifest,
                snapshot,
                u["name"],
                time.time(),
            ),
        )
        hand = c.execute(
            "select * from handoffs where case_id=? and rev=?", (cid, latest["rev"])
        ).fetchone()
        s.audit(
            c,
            cid,
            u["name"],
            "release authorized",
            {
                "handoff": hand["id"],
                "revision": hand["rev"],
                "manifest": hand["manifest"],
                "identifiers": ["full name", row["second_kind"]],
                "duplicate": bool(prior),
            },
        )
    return {
        "released": True,
        "duplicate": bool(prior),
        "handoff": {
            "id": hand["id"],
            "revision": hand["rev"],
            "manifest": hand["manifest"],
            "at": hand["at"],
            "actor": hand["actor"],
            "patient": hand["snapshot"],
        },
    }


@app.get("/api/cases/{cid}/device")
def device(cid: str, u=Depends(staff)):
    with s.db() as c:
        case(c, cid, u)
        return returns.status(c, cid)


@app.post("/api/cases/{cid}/device")
def pair_device(cid: str, p: returns.Enrollment, u=Depends(staff)):
    with authorized_write(u) as c:
        case(c, cid, u)
        return returns.enroll(c, cid, u["name"], p)


@app.delete("/api/cases/{cid}/device/{fingerprint}")
def revoke_device(cid: str, fingerprint: str, u=Depends(staff)):
    with authorized_write(u) as c:
        case(c, cid, u)
        return returns.revoke(c, cid, u["name"], fingerprint)


@app.post("/api/cases/{cid}/signed-return")
def signed_return(cid: str, p: returns.Envelope, u=Depends(staff)):
    with authorized_write(u) as c:
        case(c, cid, u)
        return returns.accept(
            c,
            cid,
            u["name"],
            p,
            lambda db, summary, _: save_session(db, summary, u),
            Summary,
        )


class Intervention(Version):
    previous: int = Field(strict=True, ge=0)
    action: Literal["rehearse_again", "escalate", "review_complete"]
    reason: str = Field(min_length=20, max_length=300)


@app.post("/api/cases/{cid}/follow-up/{event_id}")
def intervene(cid: str, event_id: uuid.UUID, p: Intervention, u=Depends(staff)):
    with authorized_write(u) as c:
        r = case(c, cid, u, p.version)
        member = professionals.authorize(c, u["name"], u["clinic"], "review")
        event = c.execute(
            """SELECT r.data,r.rev FROM results r JOIN device_returns d
            ON d.event_id=r.id AND d.case_id=r.case_id AND d.rev=r.rev AND d.kind='practice'
            WHERE r.case_id=? AND r.id=?""", (cid, str(event_id))
        ).fetchone()
        if not event:
            raise HTTPException(404, "Verified device practice unavailable")
        data = json.loads(event["data"])
        if not (data["help"] or any(data["scores"])):
            raise HTTPException(422, "No recorded mismatch or assistance request")
        previous = c.execute(
            """SELECT id,data FROM audit WHERE case_id=? AND event='staff intervention'
               AND json_extract(data,'$.result')=? ORDER BY id DESC LIMIT 1""",
            (cid, str(event_id)),
        ).fetchone()
        if p.previous != (previous["id"] if previous else 0):
            raise HTTPException(409, "Another staff member responded. Refresh follow-up.")
        if previous and json.loads(previous["data"])["action"] == "review_complete":
            raise HTTPException(409, "This review has already been completed")
        if not previous and p.action == "review_complete":
            raise HTTPException(422, "Record the intervention before marking the review complete")
        state = pointer(c, cid, event["rev"])["state"]
        if p.action == "rehearse_again" and state == "current":
            author = c.execute("SELECT manifest FROM revisions WHERE case_id=? AND rev=?", (cid,event["rev"])).fetchone()
            product.require_release(c,r,json.loads(author[0]))
        if p.action == "rehearse_again" and state != "current":
            raise HTTPException(409, "Previous plan. Escalate for a current plan check.")
        s.audit(c, cid, u["name"], "staff intervention",
                dict(result=str(event_id),revision=event["rev"],state=state,subject=member["subject"],
                     action=p.action,reason=p.reason,previous=p.previous,caseVersion=r["version"]))
        return dict(action=p.action, localOnly=True)


def active_revision(c,cid,rev,u):
    row = case(c,cid,u)
    r = c.execute("SELECT manifest, rev FROM revisions WHERE case_id=? ORDER BY rev DESC LIMIT 1",(cid,)).fetchone()
    if not r:
        raise HTTPException(404,"Revision unavailable")
    plan = json.loads(r["manifest"])
    if plan["status"] != "active" or r["rev"] != rev:
        raise HTTPException(410,"Revision withdrawn or superseded")
    try:
        patients.check_package(c,cid,plan)
    except ValueError:
        raise HTTPException(409,"Verify the patient again") from None
    product.require_release(c,row,plan)
    return plan


@app.get("/api/cases/{cid}/revision-pack/{rev}/{side}")
def revision_pack(cid: str, rev: int, side: Literal["old","new"], u=Depends(staff)):
    with s.db() as c:
        plan = active_revision(c,cid,rev,u)
        try:
            return Response(verified_media(plan["media"][side+".jpg"]),media_type="image/jpeg")
        except ValueError as exc:
            raise HTTPException(422,str(exc))


@app.get("/api/cases/{cid}/revision-audio/{rev}")
def revision_audio(cid: str, rev: int, prompt: str = "guide", u=Depends(staff)):
    if prompt not in PROMPTS and prompt != "guide":
        raise HTTPException(404)
    with s.db() as c:
        plan = active_revision(c,cid,rev,u)
        return play_verified(
            plan["audioSha256"] if prompt == "guide" else plan["media"][prompt + ".wav"]
        )


from .operations import install

install(app, staff, case)
web = s.ROOT / "apps/workstation/dist"
if web.exists():
    app.mount("/", StaticFiles(directory=web, html=True), name="workstation")

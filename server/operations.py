import csv, io, json, os, threading, time, re
from typing import Literal
from functools import lru_cache
from fastapi import Depends, HTTPException, Response
from fastapi.responses import FileResponse
from PIL import Image
from . import store as s, providers as sponsor
from .domain import Strict, Draft
from . import voice
from .transitions import Comparison


@lru_cache(maxsize=2)
def staged_evidence(directory, version):
    # Only public, synthetic fixture data. Never cache clinic data, credentials or live jobs.
    return {
        "transitionDemo": Comparison.model_validate_json(
            (directory / "transitions.json").read_bytes()
        ).review(),
        "localPhoto": {n: sponsor.local_photo(n) for n in ("before", "after")},
    }


def fixture_evidence():
    paths = ("transitions.json", "retake-before.jpg", "new.jpg")
    version = tuple(s.sha((s.FIX / p).read_bytes()) for p in paths)
    return staged_evidence(s.FIX, version)


def install(app, staff, case):
    from .app import Version, authorized_write

    voice.routes(app)

    def cancelled(j):
        with s.db() as c:
            return (
                c.execute("select status from jobs where id=?", (j,)).fetchone()[0]
                == "cancelled"
            )

    def work():
        with s.db(True) as c:
            c.execute(
                "update jobs set status='interrupted',result=? where status='running'",
                (
                    json.dumps(
                        {
                            "state": "pending",
                            "reason": "Interrupted. Check provider account before any resubmission.",
                        }
                    ),
                ),
            )
        while not stop.wait(0.3):
            with s.db(True) as c:
                row = c.execute(
                    "select * from jobs where status='queued' order by created limit 1"
                ).fetchone()
                if row:
                    c.execute(
                        "update jobs set status='running' where id=?", (row["id"],)
                    )
            if not row:
                continue
            j = row["id"]
            payload = json.loads(row["input"])
            if not payload.pop("_authorised", False):
                out = {
                    "state": "pending",
                    "reason": "Authorised credential and verified zero-cash entitlement required",
                }
                if row["kind"] == "gemini":
                    out.update(
                        state="local fallback",
                        photo=sponsor.local_photo(payload["image"]),
                    )
            else:
                out = sponsor.safe_run(
                    row["kind"], payload, j, cancelled=lambda: cancelled(j)
                )
            with s.db(True) as c:
                c.execute(
                    "update jobs set status='finished',result=? where id=? and status='running'",
                    (json.dumps(out), j),
                )

    stop = threading.Event()
    from contextlib import asynccontextmanager

    @asynccontextmanager
    async def lifespan(_):
        stop.clear()
        worker = threading.Thread(target=work, daemon=True)
        worker.start()
        try:
            yield
        finally:
            stop.set()
            worker.join(timeout=1)

    app.router.lifespan_context = lifespan

    class Job(Strict):
        kind: Literal["gemini", "elevenlabs", "adaption"]
        version: int
        image: Literal["before", "after"] = "before"
        confirmedSynthetic: Literal[True]
        confirmedScript: bool = False

    @app.post("/api/cases/{cid}/jobs")
    def queue(cid: str, p: Job, u=Depends(staff)):
        with authorized_write(u) as c:
            r = case(c, cid, u, p.version)
            cfg = sponsor.config(p.kind)
            inp = {"image": p.image} if p.kind == "gemini" else {}
            if p.kind == "elevenlabs":
                if not p.confirmedScript:
                    raise HTTPException(422, "Confirm the exact Tamil script")
                inp = {"script": Draft.model_validate_json(r["draft"]).script}
            inp["_authorised"] = sponsor.ready(p.kind)
            if (
                p.kind == "elevenlabs"
                and inp["script"]
                not in {
                    json.loads((s.FIX / "scripts.json").read_bytes())["guide"],
                    os.getenv("DOSE_APPROVED_FICTIONAL_SCRIPT", ""),
                }
                and inp["_authorised"]
            ):
                raise HTTPException(
                    422,
                    "Whitelist this corrected fictional script locally before generation",
                )
            j = s.sha(s.canon([u["clinic"], p.kind, cfg, inp]))
            old = c.execute(
                "select status,result from jobs where id=?", (j,)
            ).fetchone()
            c.execute(
                "insert or ignore into jobs values(?,?,?,?,?,?,?)",
                (j, u["clinic"], p.kind, json.dumps(inp), "queued", "{}", time.time()),
            )
        return {"id": j, "cached": bool(old)}

    @app.post("/api/jobs/{j}/cancel")
    def cancel(j: str, u=Depends(staff)):
        with authorized_write(u) as c:
            row = c.execute(
                "select * from jobs where id=? and clinic=?", (j, u["clinic"])
            ).fetchone()
            if not row:
                raise HTTPException(404, "Unknown job")
            c.execute(
                "update jobs set status='cancelled' where id=? and status in ('queued','running')",
                (j,),
            )
        ledger = s.HOME / ("training-" + j + ".json")
        if (
            row["kind"] == "adaption"
            and ledger.exists()
            and "run" in json.loads(ledger.read_bytes())
        ):
            from adaption import Adaption

            with Adaption(timeout=15, max_retries=0) as a:
                a.autoscientist.cancel(json.loads(ledger.read_bytes())["run"])
        return {"ok": True}

    @app.post("/api/cases/{cid}/bind/{j}")
    def bind(cid: str, j: str, p: Version, u=Depends(staff)):
        with authorized_write(u) as c:
            r = case(c, cid, u, p.version)
            d = Draft.model_validate_json(r["draft"])
            job = c.execute(
                "select * from jobs where clinic=? and id=? and status='finished' and kind='elevenlabs'",
                (u["clinic"], j),
            ).fetchone()
            result = json.loads(job["result"]) if job else {}
            if "audio" not in result or result["scriptHash"] != s.sha(
                d.script.encode()
            ):
                raise HTTPException(422, "No matching generated clip")
            from .bundle import binding

            d.audio = result["audio"]
            c.execute(
                "insert or replace into narration values(?,?,?)",
                (cid, d.audio, binding(d)),
            )
            c.execute(
                "update cases set draft=?,review=NULL,version=version+1 where id=?",
                (d.model_dump_json(), cid),
            )
            s.audit(c, cid, u["name"], "bind generated clip", result)
        return {"ok": True}

    @app.get("/api/preview/{j}")
    def preview(j: str, u=Depends(staff)):
        with s.db() as c:
            row = c.execute(
                "select result from jobs where clinic=? and id=? and kind='elevenlabs' and status='finished'",
                (u["clinic"], j),
            ).fetchone()
        clip = json.loads(row[0]).get("audio") if row else None
        if not clip:
            raise HTTPException(404, "No generated clip available")
        return FileResponse(s.HOME / "media" / clip, media_type="audio/mpeg")

    @app.get("/api/evidence")
    def evidence(u=Depends(staff)):
        with s.db() as c:
            jobs = [
                dict(
                    id=r["id"],
                    kind=r["kind"],
                    status=r["status"],
                    result=json.loads(r["result"]),
                    created=r["created"],
                )
                for r in c.execute(
                    "select * from jobs where clinic=? order by created desc",
                    (u["clinic"],),
                )
            ]
        artifacts = {}
        if u["clinic"] == "counter":
            for kind in ("draft", "compare"):
                path = s.HOME / ("adaption-" + kind + ".json")
                if path.exists():
                    artifact = json.loads(path.read_bytes())
                    artifacts[kind] = {
                        k: v for k, v in artifact.items() if not k.endswith("Outputs")
                    }
        return {
            **fixture_evidence(),
            "adaptionArtifacts": artifacts,
            "credentials": {
                k: bool(os.getenv(k.upper() + "_API_KEY"))
                for k in ("gemini", "adaption", "elevenlabs")
            },
            "jobs": jobs,
            "evaluation": json.loads((s.ROOT / "ml/evaluation.json").read_bytes()),
            "available": {
                k: sponsor.ready(k) for k in ["adaption", "gemini", "elevenlabs"]
            },
        }

    @app.post("/api/training/transitions")
    def transitions(p: Comparison, u=Depends(staff)):
        from .professionals import authorize
        with authorized_write(u) as c:
            authorize(c,u["name"],u["clinic"],"review")
        # Separate from patient records. This never edits a case, approves a line or issues media.
        return p.review()

    @app.post("/api/ocr/{sample}")
    def ocr(sample: Literal["printed", "blurred", "handwriting"], u=Depends(staff)):
        if sample == "handwriting":
            return {"text": "", "state": "Transcribe and clarify with the prescriber"}
        from tesserocr import PyTessBaseAPI, PSM

        with PyTessBaseAPI(path=str(s.FIX), lang="eng", psm=PSM.SINGLE_LINE) as api:
            api.SetImage(Image.open(s.FIX / (sample + ".png")))
            text = api.GetUTF8Text().strip()
            conf = api.MeanTextConf()
        return {
            "text": text if conf >= 80 else "",
            "confidence": conf,
            "state": "Local Tesseract · check transcription"
            if conf >= 80
            else "Low confidence · transcribe and clarify",
        }

    @app.get("/api/cases/{cid}/impact")
    def impact(cid: str, u=Depends(staff)):
        with s.db() as c:
            case(c, cid, u)
            latest = c.execute("SELECT max(rev) FROM revisions WHERE case_id=?", (cid,)).fetchone()[0]
            actions = {}
            for event in c.execute(
                "SELECT id,actor,data,at FROM audit WHERE case_id=? AND event='staff intervention' ORDER BY id", (cid,)
            ):
                info = json.loads(event["data"])
                actions[info["result"]] = dict(id=event["id"], actor=event["actor"], at=event["at"],
                                                action=info["action"], reason=info["reason"])
            sessions = [
                {**json.loads(r[0]), "deviceVerified": bool(r[1]), "superseded":r[3] != latest,
                 "latestRevision":latest, "intervention":actions.get(r[2])}
                for r in c.execute(
                    "SELECT r.data,d.event_id,r.id,r.rev FROM results r LEFT JOIN device_returns d ON d.event_id=r.id AND d.case_id=r.case_id AND d.rev=r.rev AND d.kind='practice' WHERE r.case_id=? ORDER BY r.at",
                    (cid,),
                )
            ]
            times = c.execute(
                "select min(r.at)-c.created from cases c join revisions r on r.case_id=c.id where c.id=?",
                (cid,),
            ).fetchone()[0]
        # A session on a superseded revision is evidence, not current performance.
        stale = [r for r in sessions if r.get("superseded")]
        current = [r for r in sessions if not r.get("superseded")]
        patients = [r for r in current if r["role"] == "patient"]
        tried = [r for r in patients if r["attempts"]]
        return dict(
            sessions=sessions,
            needsAttention=sum(bool(row["deviceVerified"] and
                (row["help"] or any(row["scores"])) and
                (row["intervention"] or {}).get("action") != "review_complete") for row in sessions),
            participants=int(bool(patients)),
            patientSessions=len(patients),
            signedDeviceSessions=sum(r["deviceVerified"] for r in current),
            caregiverSessions=len(current) - len(patients),
            supersededSessions=len(stale),
            supersededRevisions=sorted({r["revision"] for r in stale}),
            attempts=sum(len(r["attempts"]) for r in current),
            firstIndependent=[
                sum(r["scores"][0] == [] and not r["help"] for r in tried),
                len(tried),
            ],
            firstPackAndQuantity=[
                sum(
                    not r["help"]
                    and all(code == "wrong_time" for code in r["scores"][0])
                    for r in tried
                ),
                len(tried),
            ],
            oldPackChosen=[
                sum(r["attempts"][0]["choice"] in ("both", "old") for r in tried),
                len(tried),
            ],
            afterHelp=[
                sum([] in r["scores"][1:] for r in tried),
                sum(len(r["scores"]) > 1 for r in tried),
            ],
            assistance=[sum(bool(r["help"]) for r in patients), len(patients)],
            reopened24h=[
                int(any(r["reopened24h"] and not r["help"] for r in patients)),
                int(bool(patients)),
            ],
            missingFollowup=int(
                bool(patients) and not any(r["reopened24h"] for r in patients)
            ),
            setupSeconds=times,
        )

    @app.get("/api/cases/{cid}/impact.csv")
    def csv_export(cid: str, u=Depends(staff)):
        r = impact(cid, u)
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(["synthetic_case", "metric", "value", "denominator"])
        for k, v in r.items():
            if k != "sessions":
                w.writerow([cid, k, *(v if isinstance(v, list) else [v, ""])])
        return Response(
            buf.getvalue(),
            media_type="text/csv",
            headers={
                "Content-Disposition": "attachment; filename=fictional-impact.csv"
            },
        )

    @app.get("/story/{name}")
    def story(name: str):
        if name not in {
            "rehearsal-packs.png",
            "rehearsal-explanation.png",
            "rehearsal-corrected.png",
            "android-offline-guide.png",
        }:
            raise HTTPException(404)
        return FileResponse(s.ROOT / "artifacts" / name)

    @app.get("/demo-media/{name}")
    def media(name: str, v: str | None = None):
        if name not in {
            "counter.jpg",
            "new.jpg",
            "old.jpg",
            "printed.png",
            "blurred.png",
            "retake-before.jpg",
            "guide.wav",
            "pack.wav",
            "time.wav",
            "amount.wav",
            "change.wav",
            "help.wav",
            "success.wav",
            "reminder.wav",
        }:
            raise HTTPException(404)
        if name.endswith(".wav"):
            return voice.media(name[:-4], v)
        return FileResponse(s.FIX / name)

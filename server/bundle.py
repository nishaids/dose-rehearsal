import io, json, zipfile, time
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from . import store as s
from .domain import Draft, blocking

PROMPTS = ("amount", "time", "pack", "help", "change", "success", "reminder")


def media_for(c, cid, d, *, seed=True):
    # Never allow fixture caching to silently repair missing imported media.
    verified_media(d.audio)
    prompts = {
        row["name"]: row["hash"]
        for row in c.execute("select name,hash from prompts where case_id=?", (cid,))
    }
    for h in prompts.values():
        verified_media(h)
    from . import pack_capture, product

    captured = {}
    if pack_capture.required(c, cid):
        row = c.execute("SELECT * FROM cases WHERE id=?", (cid,)).fetchone()
        observation = product.checked(c, row)
        captured["new.jpg"] = observation["views"]["front"]
    cache = s.blob if seed else s.sha
    files = {
        name: cache((s.FIX / name).read_bytes())
        for name in ["old.jpg", "new.jpg"] + [name + ".wav" for name in PROMPTS]
        if name.removesuffix(".wav") not in prompts and name not in captured
    }
    files.update({name + ".wav": digest for name, digest in prompts.items()})
    files.update(captured)
    files["guide.audio"] = d.audio
    from . import voice

    if not voice.engineering():
        missing = [
            n
            for n in (*PROMPTS, "guide")
            if voice.legacy(n, files["guide.audio" if n == "guide" else n + ".wav"])
        ]
        if missing:
            raise ValueError(
                "Replace engineering audio before review: " + ", ".join(missing)
            )
    total = 0
    for digest in files.values():
        total += len(verified_media(digest))
    # Leave space for the manifest and DER signature inside the phone limit.
    if total > 12_000_000 - 16_128:
        raise ValueError("Combined media exceeds the phone import limit")
    return files


def pointer(c, cid, rev):
    """Say whether a revision is the latest signed pointer for this case."""
    row = c.execute(
        "select rev,manifest from revisions where case_id=? order by rev desc limit 1",
        (cid,),
    ).fetchone()
    if not row:
        return {"latest": None, "rev": rev, "state": "missing"}
    return {
        "latest": row["rev"],
        "rev": rev,
        "state": "current" if row["rev"] == rev else "superseded",
        "status": json.loads(row["manifest"])["status"],
    }


def verified_media(digest):
    if len(digest) != 64 or any(ch not in "0123456789abcdef" for ch in digest):
        raise ValueError("Invalid media reference")
    try:
        with (s.HOME / "media" / digest).open("rb") as stream:
            data = stream.read(8_000_001)
    except OSError as exc:
        raise ValueError("Missing media. Replace and review again.") from exc
    if len(data) > 8_000_000 or s.sha(data) != digest:
        raise ValueError("Damaged media. Replace and review again.")
    return data


def binding(d):
    # narration is also scoped by case ID and audio digest in the database.
    return s.sha(
        s.canon(
            [
                "guide-v2",
                "ta",
                "Asia/Kolkata",
                d.model_dump(mode="json", exclude={"audio"}),
            ]
        )
    )


def matches(c, cid, d):
    from . import voice

    if voice.legacy("guide", d.audio):
        return voice.engineering() and (d.pack, d.amount, d.time, d.food, d.script) == (
            "new",
            1,
            "evening",
            "after",
            json.loads((s.FIX / "scripts.json").read_bytes())["guide"],
        )
    return bool(
        c.execute(
            "select 1 from narration where case_id=? and hash=? and binding=?",
            (cid, d.audio, binding(d)),
        ).fetchone()
    )


def review_seal(cid, version, d, media, note="", authorization=None):
    from . import voice

    parts = [
        "review-v3",
        cid,
        version,
        binding(d),
        d.audio,
        media,
        voice.lines(),
        authorization,
    ]
    if note:
        parts.append(note)
    return s.sha(s.canon(parts))


def issue(c, row, user, withdraw=False):
    from . import professionals

    issuer = professionals.authorize(c, user, row["clinic"], "issue")
    d = Draft.model_validate_json(row["draft"])
    recorded = json.loads(row["review"]) if row["review"] else None
    if not withdraw:
        issues, _ = blocking(d, (recorded or {}).get("reconciliation"))
        if issues or recorded is None:
            raise ValueError(
                "Resolve issues and review the exact saved script, prompts and sound"
            )
    revision = c.execute(
        "select coalesce(max(rev),0)+1 from revisions where case_id=?", (row["id"],)
    ).fetchone()[0]
    if withdraw and revision == 1:
        raise ValueError("No previous revision")
    files = {} if withdraw else media_for(c, row["id"], d, seed=False)
    if not withdraw:
        review = recorded
        note = (review.get("reconciliation") or {}).get("note", "")
        authorization = professionals.seal_subject(c, row, review.get("by"))
        if (
            review.get("authorization") != authorization
            or not matches(c, row["id"], d)
            or review.get("seal")
            != review_seal(row["id"], row["version"], d, files, note, authorization)
        ):
            raise ValueError(
                "Instructions, authority or media changed. Listen and review again."
            )
        if authorization["reviewer"]["subject"] == issuer["subject"]:
            raise ValueError(
                "A different authorized staff member must issue this reviewed plan."
            )
    patient = c.execute(
        "select patient_id from cases c join patients p on c.patient_id=p.id and p.clinic=c.clinic where c.id=?",
        (row["id"],),
    ).fetchone()
    if not patient or not patient["patient_id"]:
        raise ValueError("Bind the patient before issuing")
    plan = dict(
        schema=1,
        issuer="tech-phantoms-demo",
        authorizationSha256=s.sha(
            s.canon([issuer, recorded if not withdraw else None])
        ),
        caseId=row["id"],
        patient=patient["patient_id"],
        revision=revision,
        status="withdrawn" if withdraw else "active",
        zone="Asia/Kolkata",
        clock=d.clock,
        pack=d.pack,
        amount=d.amount,
        time=d.time,
        food=d.food,
        start=str(d.start) if d.start else None,
        end=str(d.end) if d.end else None,
        media=files,
        packs={"old": "stopped", "new": "current"},
        audioSha256=None if withdraw else d.audio,
    )
    data = s.canon(plan)
    sig = s.key().sign(data, ec.ECDSA(hashes.SHA256()))
    c.execute(
        "insert into revisions values(?,?,?,?,?,?,?)",
        (row["id"], revision, data, sig, row["draft"], user, time.time()),
    )
    c.execute("update cases set version=version+1,review=NULL where id=?", (row["id"],))
    s.audit(
        c,
        row["id"],
        user,
        "withdraw" if withdraw else "approve",
        {
            "revision": revision,
            "sourceVersion": row["version"],
            "issuerAuthorization": issuer,
            "review": recorded if not withdraw else None,
        },
    )
    return plan


def export(row):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("manifest.json", row["manifest"])
        z.writestr("signature.der", row["signature"])
        for name, h in json.loads(row["manifest"])["media"].items():
            b = verified_media(h)
            z.writestr(name, b)
    return out.getvalue()


def verified_plan(c, row):
    """Check stored signed bytes and their projection before any patient-facing use."""
    from cryptography.exceptions import InvalidSignature, UnsupportedAlgorithm
    from cryptography.hazmat.primitives.serialization import load_der_public_key
    from fastapi import HTTPException

    try:
        issuer = c.execute("SELECT public FROM issuer_binding WHERE id=1").fetchone()
        key = load_der_public_key(issuer[0])
        if not isinstance(key, ec.EllipticCurvePublicKey) or not isinstance(
            key.curve, ec.SECP256R1
        ):
            raise ValueError()
        key.verify(row["signature"], row["manifest"], ec.ECDSA(hashes.SHA256()))
        plan = json.loads(row["manifest"])
        if plan["caseId"] != row["case_id"] or plan["revision"] != row["rev"]:
            raise ValueError()
        if plan["status"] == "active":
            draft = Draft.model_validate_json(row["snapshot"]).model_dump(mode="json")
            if any(
                draft[k] != plan[k]
                for k in ["pack", "amount", "time", "food", "clock", "start", "end"]
            ):
                raise ValueError()
            if draft["audio"] != plan["audioSha256"]:
                raise ValueError()
        return plan
    except (
        ValueError,
        TypeError,
        KeyError,
        IndexError,
        InvalidSignature,
        UnsupportedAlgorithm,
    ):
        raise HTTPException(
            409, "Signed revision integrity check failed. Request staff review."
        ) from None

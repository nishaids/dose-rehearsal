import io, json, zipfile, time
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from . import store as s
from .domain import Draft, check

PROMPTS = ("amount", "time", "pack", "help", "change", "success", "reminder")


def media_for(c, cid, d):
    files = {
        name: s.blob((s.FIX / name).read_bytes())
        for name in ["old.jpg", "new.jpg"] + [name + ".wav" for name in PROMPTS]
    }
    for row in c.execute("select name,hash from prompts where case_id=?", (cid,)):
        files[row["name"] + ".wav"] = row["hash"]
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
    if sum((s.HOME / "media" / h).stat().st_size for h in files.values()) > 12_000_000:
        raise ValueError("Combined media exceeds the phone limit of 12 MB")
    return files


def binding(d):
    return s.sha(s.canon([d.script, d.pack, d.amount, d.time, d.food]))


def issue(c, row, user, withdraw=False):
    d = Draft.model_validate_json(row["draft"])
    if not withdraw and (check(d)["issues"] or row["review"] is None):
        raise ValueError(
            "Resolve issues and review the exact saved script, prompts and sound"
        )
    revision = c.execute(
        "select coalesce(max(rev),0)+1 from revisions where case_id=?", (row["id"],)
    ).fetchone()[0]
    if withdraw and revision == 1:
        raise ValueError("No previous revision")
    files = {} if withdraw else media_for(c, row["id"], d)
    if not withdraw and json.loads(row["review"]).get("media") != files:
        raise ValueError("Media changed. Listen and review again.")
    plan = dict(
        schema=1,
        issuer="tech-phantoms-demo",
        caseId=row["id"],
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
            "review": row["review"],
        },
    )
    return plan


def export(row):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("manifest.json", row["manifest"])
        z.writestr("signature.der", row["signature"])
        for name, h in json.loads(row["manifest"])["media"].items():
            b = (s.HOME / "media" / h).read_bytes()
            if s.sha(b) != h:
                raise ValueError("Media checksum failed")
            z.writestr(name, b)
    return out.getvalue()

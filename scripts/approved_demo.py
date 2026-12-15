"""Reissue only the signed fictional demonstration with listener-selected audio.
No writes to staff case history, no pharmacist attestation or real patient plans.
"""

import json, zipfile, subprocess, io, wave
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from backend.api import store as s, voice
from backend.api.bundle import export

OUT = s.ROOT / "artifacts"
NAME = "Dose-Rehearsal-Sarah-r4.dose"
APPROVED_WORDING = "97439a50ea71e334f456f158502aa115211013c95a5a1fe076bc1fbccf5242e2"
SAMPLE = "29fa5c68a7c2a9d2ff163c0ee6abbc7c7e627f58f29ac6b3d3755299d3269907"


def verify(z):
    raw = z.read("manifest.json")
    s.key().public_key().verify(z.read("signature.der"), raw, ec.ECDSA(hashes.SHA256()))
    plan = json.loads(raw)
    for name, sha in plan["media"].items():
        assert s.sha(z.read(name)) == sha
    return plan


def build():
    if not __debug__ or voice.engineering():
        raise SystemExit("Use the workstation in normal mode")
    assert s.sha(s.canon(voice.lines())) == APPROVED_WORDING
    proof = json.loads((OUT / "tamil-preview.json").read_bytes())
    assert proof["A"]["audio"] == SAMPLE == s.sha(voice.preview_file("A").read_bytes())
    with zipfile.ZipFile(OUT / "engineering-r2.dose") as z:
        plan = verify(z)
        assert (
            plan["caseId"],
            plan["revision"],
            plan["status"],
            plan["pack"],
            plan["time"],
            plan["food"],
            plan["amount"],
            plan["clock"],
        ) == (s.CASE, 2, "active", "new", "evening", "after", 1, "19:30")
        for image in ("old.jpg", "new.jpg"):
            assert plan["media"][image] == s.sha((s.FIX / image).read_bytes())
            s.blob(z.read(image))
    media = plan["media"]
    files = {}
    for n in voice.lines():
        info = proof[n]
        src = voice.preview_file(n)
        assert (
            info["source"] == "ElevenLabs MCP"
            and info["model"] == proof["A"]["model"]
            and info["voice"] == proof["A"]["voice"]
        )
        assert (
            s.sha(src.read_bytes()) == info["audio"]
            and info["browserPlaybackSeconds"] > 0
        )
        dest = src.with_suffix(".wav")
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-i",
                str(src),
                "-map_metadata",
                "-1",
                "-ac",
                "1",
                "-ar",
                "24000",
                "-c:a",
                "pcm_s16le",
                str(dest),
            ],
            check=True,
        )
        with wave.open(str(dest)) as w:
            seconds = w.getnframes() / w.getframerate()
            assert 0.3 < seconds < (7 if n == "reminder" else 120)
            assert abs(seconds - info["duration"]) < 0.2
        key = "guide.audio" if n == "guide" else n + ".wav"
        digest = s.blob(dest.read_bytes())
        assert digest != media[key] and not voice.legacy(n, digest)
        media[key] = digest
        files[n] = info["audio"]
    assert len(set(files.values())) == 8
    # The isolated device series previously ended at withdrawal 3.
    plan.update(revision=4, audioSha256=media["guide.audio"])
    raw = s.canon(plan)
    bundle = OUT / NAME
    if not bundle.exists():
        sig = s.key().sign(raw, ec.ECDSA(hashes.SHA256()))
        data = export({"manifest": raw, "signature": sig})
        assert len(data) < 12_000_000
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            assert verify(z) == plan
        with bundle.open("xb") as out:
            out.write(data)
    with zipfile.ZipFile(bundle) as z:
        assert verify(z) == plan
    release = dict(
        revision=4,
        voice="Sarah",
        sample=SAMPLE,
        script=APPROVED_WORDING,
        clips=files,
        attribution="Audio by ElevenLabs",
        scope="Isolated fictional demonstration only",
        pharmacistAttestation=False,
        approval="User selected A and approved eight lines",
        bundleSha256=s.sha(bundle.read_bytes()),
    )
    (OUT / "sarah-release.json").write_bytes(s.canon(release))
    directory = s.ROOT / "frontend/web/public"
    directory.mkdir(exist_ok=True)
    (directory / "sarah-release.json").write_bytes(s.canon(release))
    print(bundle, release["bundleSha256"])


if __name__ == "__main__":
    build()

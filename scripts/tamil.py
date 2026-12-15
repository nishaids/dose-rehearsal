"""Fictional Tamil comparison, then listener-gated production. No signing or automatic review."""

import json, os, sys, subprocess, shutil
import httpx
from backend.api import providers as p, voice, store as s
from scripts.access import eleven

folder = s.HOME / "voice-review"


def generate(action):
    if not p.ready("elevenlabs"):
        raise SystemExit("Confirm no cash spend and configure ElevenLabs first")
    folder.mkdir(exist_ok=True)
    with httpx.Client(timeout=25) as client:
        info = eleven(client)
        if info["tier"] != "free" or info["overage"]:
            raise SystemExit("Check tier and overage. Only the free route is enabled.")
        stock = dict(info["stock"])
        model = next(
            (m for m in ("eleven_v3", "eleven_flash_v2_5") if m in info["tamil"]), None
        )
        if not model:
            raise SystemExit("No verified Tamil-capable voice model")
        if action == "samples":
            # Compare only built-in, non-cloned voices returned by this account.
            chosen = sorted(
                stock,
                key=lambda k: (
                    stock[k].split(" - ")[0]
                    not in ["Sarah", "George", "Alice", "Brian"],
                    stock[k],
                ),
            )[:2]
            if len(chosen) != 2:
                raise SystemExit("Need two authorised stock voices")
            batch = [
                (name, vid, voice.sample_text())
                for name, vid in zip(("A", "B"), chosen)
            ]
        else:
            choice = os.getenv("DOSE_LISTENER_CHOICE", "")
            if (
                choice not in ("A", "B")
                or not voice.preview_file(choice)
                or os.getenv("DOSE_WORDING_SHA") != s.sha(s.canon(voice.lines()))
            ):
                raise SystemExit(
                    "Listening approval and current wording digest required"
                )
            sample = json.loads((folder / (choice + ".json")).read_bytes())
            model = sample["model"]
            if model not in info["tamil"] or sample["voice"] not in stock:
                raise SystemExit("Selected sample no longer available")
            batch = [
                (name, sample["voice"], text) for name, text in voice.lines().items()
            ]
        if info["remaining"] < sum(max(100, len(text) * 3) for _, _, text in batch):
            raise SystemExit("Insufficient confirmed quota")
        for name, vid, text in batch:
            meta = folder / (name + ".json")
            if meta.exists():
                previous = json.loads(meta.read_bytes())
                if (
                    voice.preview_file(name)
                    and previous["voice"] == vid
                    and previous["model"] == model
                ):
                    continue
                raise SystemExit(
                    "Existing sample differs. Archive it before regenerating."
                )
            lock = folder / (name + ".pending")
            if lock.exists():
                raise SystemExit(
                    "Check provider history before repeating an interrupted request"
                )
            lock.touch(exist_ok=False)
            os.environ.update(
                ELEVENLABS_VOICE_ID=vid,
                DOSE_APPROVED_FICTIONAL_SCRIPT=text,
                ELEVENLABS_MODEL=model,
            )
            result = p.safe_run("elevenlabs", {"script": text}, name, client=client)
            if result["state"] != "live":
                raise SystemExit(result["reason"])
            shutil.copy(s.HOME / "media" / result["audio"], folder / (name + ".mp3"))
            meta.write_bytes(s.canon(result))
            lock.unlink()
            print(name, "generated", model, stock[vid])
        if action == "clips":
            for name in voice.lines():
                subprocess.run(
                    [
                        "ffmpeg",
                        "-v",
                        "error",
                        "-y",
                        "-i",
                        str(voice.preview_file(name)),
                        "-ac",
                        "1",
                        "-ar",
                        "24000",
                        "-c:a",
                        "pcm_s16le",
                        str(folder / (name + ".wav")),
                    ],
                    check=True,
                )
            print("Review each WAV and import through the counter.")
        print("http://127.0.0.1:8766/tamil-preview")


def release():
    with s.db() as c:
        row = c.execute(
            "select * from revisions where case_id=? order by rev desc limit 1",
            (s.CASE,),
        ).fetchone()
    if not row or voice.engineering():
        raise SystemExit("No signed counter revision")
    digest = s.sha(row["manifest"])
    if input(
        "Confirm the latest signed clips are fictional and approved for the public demo. Type RELEASE "
        + str(row["rev"])
        + ": "
    ) != "RELEASE " + str(row["rev"]):
        return
    path = s.HOME / "public-audio.json"
    path.write_bytes(
        s.canon({"manifest": digest, "scripts": s.sha(s.canon(voice.lines()))})
    )
    if not voice.approved():
        path.unlink()
        raise SystemExit(
            "The latest revision does not match the approved fictional script and plan"
        )
    from backend.api.bundle import export

    dest = s.ROOT / "artifacts" / ("reviewed-r" + str(row["rev"]) + ".dose")
    dest.write_bytes(export(row))
    print("Published", dest)


if __name__ == "__main__":
    try:
        if sys.argv[1] == "release":
            release()
        elif sys.argv[1] in ("clips", "samples"):
            generate(sys.argv[1])
    except Exception as exc:
        raise SystemExit("Could not finish Tamil workflow: " + type(exc).__name__)

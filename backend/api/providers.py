"""Narrow adapters. Only the worker invokes external services. No network during DB transactions."""

import base64, io, json, os, re, time
from typing import Literal
import httpx
from PIL import Image, ImageFilter, ImageStat
from pydantic import Field
from .domain import Strict
from . import store as s


class Photo(Strict):
    image: Literal["before", "after"]
    flag: Literal["clear", "glare", "blur", "framing", "unable"]
    observation: str = Field(max_length=180)
    retake: str = Field(max_length=180)


def config(kind):
    if kind == "gemini":
        return {
            "model": os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite"),
            "qualityPrompt": 2,
            "imagePair": [
                s.sha((s.FIX / n).read_bytes())
                for n in ("retake-before.jpg", "new.jpg")
            ],
        }
    if kind == "elevenlabs":
        return {
            "model": os.getenv("ELEVENLABS_MODEL", "eleven_flash_v2_5"),
            "voice": os.getenv("ELEVENLABS_VOICE_ID", ""),
            "language": "ta",
        }
    return {
        "dataset": s.sha((s.ROOT / "ml/train.csv").read_bytes()),
        "model": os.getenv("ADAPTION_MODEL", ""),
        "split": s.sha((s.ROOT / "ml/test.jsonl").read_bytes()),
    }


def staged(which):
    return Image.open(
        s.FIX / {"before": "retake-before.jpg", "after": "new.jpg"}[which]
    ).convert("RGB")


def local_photo(which):
    im = staged(which).convert("L")
    im = im.crop((35, 35, im.width - 35, im.height - 35))
    edge = ImageStat.Stat(
        im.filter(ImageFilter.FIND_EDGES).crop((3, 3, im.width - 3, im.height - 3))
    ).var[0]
    return {
        "image": which,
        "flag": "blur" if edge < 30 else "unable",
        "observation": "Local edge variance %.1f" % edge,
        "retake": "Check the markings and framing at the counter.",
    }


def ready(kind):
    key = {
        "gemini": "GEMINI_API_KEY",
        "adaption": "ADAPTION_API_KEY",
        "elevenlabs": "ELEVENLABS_API_KEY",
    }[kind]
    if kind == "adaption" and os.getenv("DOSE_LABELS_REVIEWED") != "confirmed":
        return False
    return (
        bool(os.getenv(key))
        and os.getenv("DOSE_" + kind.upper() + "_ZERO_CASH") == "confirmed"
    )


def run(kind, p, job, client=None, cancelled=lambda: False):
    if not ready(kind):
        return {
            "state": "local fallback" if kind == "gemini" else "pending",
            "reason": "Authorised credential and verified zero-cash entitlement required",
            **({"photo": local_photo(p["image"])} if kind == "gemini" else {}),
        }
    cfg = config(kind)
    if kind == "adaption":
        from adaption import Adaption

        if not cfg["model"] or os.getenv("DOSE_LABELS_REVIEWED") != "confirmed":
            return {
                "state": "pending",
                "reason": "Confirm reviewed training labels and selected eligible model",
            }
        with Adaption(timeout=20, max_retries=0) as api:
            ids = s.HOME / ("training-" + job + ".json")
            ledger = json.loads(ids.read_bytes()) if ids.exists() else {}

            def checkpoint():
                tmp = ids.with_suffix(".tmp")
                tmp.write_bytes(s.canon(ledger))
                os.replace(tmp, ids)

            expected = json.loads((s.ROOT / "ml/evaluation.json").read_bytes())[
                "hashes"
            ]
            if (
                cfg["dataset"] != expected["train.csv"]
                or cfg["split"] != expected["test.jsonl"]
            ):
                raise ValueError("Frozen data changed")
            if "dataset" not in ledger:
                ledger["dataset"] = api.datasets.upload_file(
                    str(s.ROOT / "ml/train.csv"),
                    processing_mode="raw",
                    column_mapping={"prompt": "instruction", "completion": "response"},
                ).dataset_id
                checkpoint()
            for _ in range(18):
                if cancelled():
                    return {"state": "cancelled"}
                status = api.datasets.get_status(ledger["dataset"])
                if status.status == "failed":
                    raise ValueError("Upload processing failed")
                if status.row_count:
                    break
                time.sleep(3)
            else:
                return {
                    "state": "pending",
                    "reason": "Dataset processing needs status check",
                    "dataset": ledger["dataset"],
                }
            if cancelled():
                return {"state": "cancelled"}
            if "run" not in ledger:
                existing = next(
                    iter(api.autoscientist.list(dataset_id=ledger["dataset"])), None
                )
                if existing is not None:
                    ledger["run"] = existing.id
                    checkpoint()
                elif ledger.get("submissionAttempted"):
                    return {
                        "state": "pending",
                        "reason": "Submission uncertain. Check provider history before retrying.",
                    }
            if "run" not in ledger:
                ledger["submissionAttempted"] = True
                checkpoint()
                result = api.autoscientist.create(
                    dataset_id=ledger["dataset"],
                    model=cfg["model"],
                    training_method="instruction",
                    max_iterations=1,
                    augmentation_domain_rows=max(0, 1000 - status.row_count),
                    augmentation_general_rows=0,
                    idempotency_key=job,
                )
                ledger["run"] = result.id
                checkpoint()
            if cancelled():
                api.autoscientist.cancel(ledger["run"])
                return {"state": "cancelled"}
            run = api.autoscientist.get(ledger["run"])
            return dict(
                state="live submission",
                run=run.id,
                status=run.status,
                **cfg,
                datasetId=ledger["dataset"],
            )
    own = client is None
    client = client or httpx.Client(timeout=httpx.Timeout(20, connect=5))
    try:
        if kind == "gemini":
            im = staged(p["image"])
            im.thumbnail((512, 512))
            buf = io.BytesIO()
            im.save(buf, format="JPEG", quality=82)
            schema = {
                "type": "OBJECT",
                "properties": {
                    "image": {"type": "STRING", "enum": [p["image"]]},
                    "flag": {
                        "type": "STRING",
                        "enum": ["clear", "glare", "blur", "framing", "unable"],
                    },
                    "observation": {"type": "STRING"},
                    "retake": {"type": "STRING"},
                },
                "required": ["image", "flag", "observation", "retake"],
            }
            if not re.fullmatch(r"[a-zA-Z0-9._-]+", cfg["model"]):
                raise ValueError("Invalid model")
            body = {
                "contents": [
                    {
                        "parts": [
                            {
                                "text": "Review only blur, glare and framing for staged image "
                                + p["image"]
                                + ". Inspect edge sharpness of the coloured symbol and box corners. A complete box can still be out of focus. Ignore the background. Report only visible image quality. Never identify medicine, strength or instructions. Use a short visual observation and a specific retake suggestion, or say no retake needed if clear."
                            },
                            {
                                "inlineData": {
                                    "mimeType": "image/jpeg",
                                    "data": base64.b64encode(buf.getvalue()).decode(),
                                }
                            },
                        ]
                    }
                ],
                "generationConfig": {
                    "responseMimeType": "application/json",
                    "responseSchema": schema,
                    "maxOutputTokens": 500,
                },
            }
            for i in range(2):
                r = client.post(
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    + cfg["model"]
                    + ":generateContent",
                    headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
                    json=body,
                )
                delay = r.headers.get("Retry-After", "")
                if not (
                    r.status_code == 429
                    and i == 0
                    and delay.isdigit()
                    and int(delay) <= 3
                ):
                    break
                time.sleep(int(delay))
                if cancelled():
                    return {"state": "cancelled"}
            r.raise_for_status()
            photo = Photo.model_validate_json(
                r.json()["candidates"][0]["content"]["parts"][-1]["text"]
            )
            if photo.image != p["image"]:
                raise ValueError("Image ID mismatch")
            return dict(
                state="live",
                photo=photo.model_dump(),
                inputSha=s.sha(buf.getvalue()),
                **cfg,
            )
        if not re.fullmatch("[A-Za-z0-9]{10,80}", cfg["voice"]):
            return {"state": "pending", "reason": "Select an authorised stock voice"}
        if cfg["model"] not in ("eleven_v3", "eleven_flash_v2_5"):
            raise ValueError("Unsupported model")
        permitted = {
            json.loads((s.FIX / "scripts.json").read_bytes())["guide"],
            os.getenv("DOSE_APPROVED_FICTIONAL_SCRIPT", ""),
        }
        if p["script"] not in permitted:
            return {
                "state": "pending",
                "reason": "Staff must whitelist the corrected fictional script locally",
            }
        r = client.post(
            "https://api.elevenlabs.io/v1/text-to-speech/" + cfg["voice"],
            headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"]},
            json={"text": p["script"], "model_id": cfg["model"], "language_code": "ta"},
        )
        r.raise_for_status()
        if not (
            16 < len(r.content) <= 8_000_000
            and (r.content[:3] == b"ID3" or r.content[0] == 255)
        ):
            raise ValueError("Invalid generated audio")
        return dict(
            state="live",
            audio=s.blob(r.content),
            scriptHash=s.sha(p["script"].encode()),
            licence="Non-commercial demo only. Audio by ElevenLabs.",
            **cfg,
        )
    finally:
        if own:
            client.close()


def safe_run(kind, p, job, **kwargs):
    try:
        return run(kind, p, job, **kwargs)
    except Exception as e:
        code = getattr(getattr(e, "response", None), "status_code", None)
        reason = (
            "HTTP " + str(code)
            if code
            else (
                "Timed out"
                if isinstance(e, httpx.TimeoutException)
                else "Provider response unavailable or invalid"
            )
        )
        out = {
            "state": "local fallback" if kind == "gemini" else "pending",
            "reason": reason,
        }
        if kind == "gemini":
            out["photo"] = local_photo(p["image"])
        return out

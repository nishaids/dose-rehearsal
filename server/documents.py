"""Short-lived document previews. No raw scan, path or provider credentials retained."""

import hashlib
import hmac
import json
import os
from pathlib import Path
import secrets
import subprocess
import sys
import threading
import time

from fastapi import HTTPException
from . import store as s
from .domain import Draft, Strict, extract, unmapped
from pydantic import Field
from typing import Literal

KEY = secrets.token_bytes(32)
WORKER = threading.BoundedSemaphore(1)
LIMIT = 4 * 1024**2
FORMATS = {
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "png": "image/png",
    "pdf": "application/pdf",
}


def decode(file):
    kind = Path(file.filename or "").suffix.lower().lstrip(".")
    if kind not in FORMATS or FORMATS[kind] != file.content_type:
        raise HTTPException(415, "Choose a JPEG, PNG or scanned PDF")
    data = file.file.read(LIMIT + 1)
    if len(data) > LIMIT:
        raise HTTPException(413, "Maximum file size is 4 MiB")
    if not WORKER.acquire(False):
        raise HTTPException(429, "Another local scan is in progress")
    try:
        # A child bounds runtime and contains native decoder crashes. Never inherit API keys.
        result = subprocess.run(
            [
                sys.executable,
                "-I",
                str(Path(__file__).with_name("scan_worker.py")),
                kind,
            ],
            input=data,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            timeout=18,
            cwd=Path(__file__).parent,
            check=True,
            env={
                k: v
                for k, v in os.environ.items()
                if k.upper()
                in {
                    "SYSTEMROOT",
                    "WINDIR",
                    "TEMP",
                    "TMP",
                    "PATH",
                    "USERPROFILE",
                    "LOCALAPPDATA",
                }
            },
        )
        scan = json.loads(result.stdout)
        text = "\n".join(line["text"] for line in scan["lines"])
        if not 1 <= len(text) <= 2000:
            raise ValueError()
        parsed = extract(text)
        if unmapped(text, parsed):
            parsed["issues"].append("Unmapped content. Verify all instructions.")
        scan.update(
            text=text,
            digest=s.sha(data),
            parser="Local rules v4",
            candidate=parsed,
            uncertain=any(line["confidence"] < 80 for line in scan["lines"]),
        )
        return scan
    except (ValueError, OSError, subprocess.SubprocessError):
        raise HTTPException(
            422, "Cannot read this document safely. Retake or transcribe it."
        ) from None
    finally:
        WORKER.release()


def signature(scan, row, actor):
    context = [
        actor["token"],
        row["clinic"],
        row["id"],
        row["patient_id"],
        row["version"],
        scan,
    ]
    return hmac.new(KEY, s.canon(context), hashlib.sha256).hexdigest()


class Confirmation(Strict):
    version: int = Field(strict=True, ge=1)
    scan: dict
    signature: str = Field(pattern="^[0-9a-f]{64}$")
    name: str = Field(min_length=1, max_length=120)
    second: str = Field(min_length=1, max_length=100)
    confirmed: Literal[True]


def current(db, cid):
    row = db.execute(
        "SELECT data FROM audit WHERE case_id=? AND event='document verified' ORDER BY rowid DESC LIMIT 1",
        (cid,),
    ).fetchone()
    return json.loads(row[0]) if row else None


def apply(db, row, user, request):
    from . import patients

    scan = request.scan
    if (
        not hmac.compare_digest(signature(scan, row, user), request.signature)
        or scan["expires"] < time.time()
    ):
        raise HTTPException(409, "Preview expired or changed. Scan again.")
    if scan["uncertain"]:
        raise HTTPException(422, "Retake the document before using it")
    patient = patients.for_case(db, row["id"])
    if not patient or not patients.matches(patient, request.name, request.second):
        raise HTTPException(422, "Check both identifiers against this case")
    d = Draft.model_validate_json(row["draft"])
    before = d.doctor
    d.doctor = scan["text"]
    d.clarification = d.clarified_by = ""
    d.amount = d.pack = d.time = d.food = d.start = d.end = d.clock = None
    db.execute(
        "UPDATE cases SET draft=?,review=NULL,version=version+1 WHERE id=?",
        (d.model_dump_json(), row["id"]),
    )
    s.audit(
        db,
        row["id"],
        user["name"],
        "document verified",
        {
            "scan": scan,
            "patient": row["patient_id"],
            "by": user["name"],
            "previous": before,
            "version": row["version"] + 1,
        },
    )
    return {"ok": True}

"""Two independent photographs of a fictional replacement pack. Never classify medicine by appearance."""

from datetime import date, datetime, timezone, timedelta
from io import BytesIO
from PIL import Image, ImageOps, ImageStat, ImageFilter
from fastapi import HTTPException
from pydantic import Field
from typing import Literal
from .domain import Strict
from . import store as s


class Label(Strict):
    code: str = Field(min_length=1, max_length=48)
    batch: str = Field(pattern=r"^[a-zA-Z0-9-]{1,36}$")
    expires: date
    legible: bool = Field(strict=True)
    confirmed: Literal[True]


def today():
    return datetime.now(timezone(timedelta(hours=5, minutes=30))).date()


def photo(upload):
    try:
        data = upload.file.read(4_194_305)
        if len(data) > 4_194_304:
            raise ValueError()
        with Image.open(BytesIO(data), formats=["JPEG", "PNG"]) as im:
            if (
                upload.content_type != Image.MIME.get(im.format)
                or min(im.size) < 128
                or im.width * im.height > 8_000_000
                or getattr(im, "n_frames", 1) != 1
                or "A" in im.getbands()
                or "transparency" in im.info
            ):
                raise ValueError()
            rgb = ImageOps.exif_transpose(im).convert("RGB")
            rgb.thumbnail((1280, 1280))
            gray = rgb.convert("L")
            edges = gray.filter(ImageFilter.FIND_EDGES).crop(
                (2, 2, gray.width - 2, gray.height - 2)
            )
            weak = (
                ImageStat.Stat(gray).stddev[0] < 12
                or ImageStat.Stat(edges).stddev[0] < 7
            )
            clean = BytesIO()
            rgb.info.clear()
            rgb.save(clean, "JPEG", quality=90)
            return clean.getvalue(), weak
    except (OSError, ValueError, Image.DecompressionBombError, SyntaxError):
        raise HTTPException(
            422, "Retake a clear, opaque JPEG or PNG of the whole pack"
        ) from None


def store_views(front, back, label):
    a, weak_a = front
    b, weak_b = back
    return dict(
        front=s.blob(a),
        back=s.blob(b),
        label=label.model_dump(mode="json"),
        weak=weak_a or weak_b,
        reference="Fictional Practice B catalogue, SIM-B",
    )


def assess(result, views, end=None):
    from .bundle import verified_media

    label = Label.model_validate(views["label"])
    for side in ["front", "back"]:
        verified_media(views[side])
    if label.code != result["code"] or not result["observed"]:
        reason = "Unrecognised fictional code"
    elif views["front"] == views["back"]:
        reason = "Use two distinct pack views"
    elif views["weak"] or not label.legible:
        reason = "Retake both views and verify the label"
    elif label.expires <= today() or (end and label.expires <= end):
        reason = "Check the expiry against the entire schedule"
    else:
        reason = None
    if reason:
        result["comparison"].update(quarantine=True, reason=reason, state="uncertain")
    result["views"] = views
    return result


def required(db, cid):
    return bool(
        db.execute(
            "SELECT 1 FROM audit WHERE case_id=? AND event='pack capture required' LIMIT 1",
            (cid,),
        ).fetchone()
    )

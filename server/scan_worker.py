"""Local, bounded OCR child. Receives bytes on stdin and returns line boxes only."""

import io
import json
from pathlib import Path
import re
import sys

from PIL import Image, ImageOps
from tesserocr import PyTessBaseAPI, PSM, RIL, tesseract_version

DATA = Path(__file__).resolve().parents[1] / "fixtures/synthetic"
LIMIT = 8_000_000


def dimensions(w, h):
    if not (32 <= min(w, h) and max(w, h) <= 6000 and w * h <= LIMIT):
        raise ValueError("Unsupported dimensions")


def pages(data, kind):
    if kind == "pdf":
        import pypdfium2 as pdf

        # Render pixels only. No navigation, forms, annotation or text-layer execution.
        if (
            not data.startswith(b"%PDF-")
            or not data.rstrip().endswith(b"%%EOF")
            or re.search(
                rb"/(?:Encrypt|JS|JavaScript|Launch|EmbeddedFile|OpenAction|AcroForm|RichMedia|AA)\b",
                data,
            )
        ):
            raise ValueError("Unsupported PDF")
        doc = pdf.PdfDocument(data)
        if not 1 <= len(doc) <= 3:
            raise ValueError("Page limit")
        for page in doc:
            w, h = page.get_size()
            dimensions(w * 2, h * 2)
            bitmap = page.render(scale=2, draw_annots=False)
            yield bitmap.to_pil().copy()
            bitmap.close()
            page.close()
        doc.close()
    else:
        fmt = {"png": "PNG", "jpg": "JPEG", "jpeg": "JPEG"}[kind]
        with Image.open(io.BytesIO(data), formats=[fmt]) as im:
            dimensions(*im.size)
            if getattr(im, "n_frames", 1) != 1:
                raise ValueError("One frame only")
            im.verify()
        with Image.open(io.BytesIO(data), formats=[fmt]) as im:
            if "A" in im.getbands() or "transparency" in im.info:
                rgba = im.convert("RGBA")
                background = Image.new("RGB", im.size, "white")
                background.paste(rgba, mask=rgba.getchannel("A"))
                yield background
            else:
                yield ImageOps.exif_transpose(im).copy()


def scan(data, kind):
    lines = []
    with PyTessBaseAPI(path=str(DATA), lang="eng", psm=PSM.AUTO) as api:
        for index, image in enumerate(pages(data, kind), 1):
            im = ImageOps.autocontrast(image.convert("L"))
            api.SetPageSegMode(PSM.SINGLE_BLOCK if im.height < 400 else PSM.AUTO)
            api.SetImage(im)
            api.Recognize()
            it = api.GetIterator()
            before = len(lines)
            while it:
                line = (it.GetUTF8Text(RIL.TEXTLINE) or "").strip()
                if line:
                    lines.append(
                        dict(
                            page=index,
                            box=it.BoundingBox(RIL.TEXTLINE),
                            size=im.size,
                            text=line,
                            confidence=int(it.Confidence(RIL.TEXTLINE)),
                        )
                    )
                if not it.Next(RIL.TEXTLINE):
                    break
            if len(lines) == before or len(lines) > 80:
                raise ValueError("Retake")
            api.Clear()
    return {"lines": lines, "engine": tesseract_version().splitlines()[0]}


if __name__ == "__main__":
    try:
        print(json.dumps(scan(sys.stdin.buffer.read(4_194_305), sys.argv[1])))
    except Exception:
        sys.exit(2)

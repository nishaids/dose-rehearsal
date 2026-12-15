from pathlib import Path

from PIL import Image
from tesserocr import PSM, PyTessBaseAPI


def read_sample(fixtures: Path, sample: str) -> dict:
    """Read a known printed fixture locally and require review when uncertain."""
    if sample == "handwriting":
        return {"text": "", "state": "Transcribe and clarify with the prescriber"}

    with PyTessBaseAPI(path=str(fixtures), lang="eng", psm=PSM.SINGLE_LINE) as api:
        api.SetImage(Image.open(fixtures / (sample + ".png")))
        text = api.GetUTF8Text().strip()
        confidence = api.MeanTextConf()
    return {
        "text": text if confidence >= 80 else "",
        "confidence": confidence,
        "state": "Local Tesseract · check transcription"
        if confidence >= 80
        else "Low confidence · transcribe and clarify",
    }

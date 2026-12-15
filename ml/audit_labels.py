"""Check each synthetic label against source literals independently of the extractor."""

import csv, json, re
from pathlib import Path
from backend.api import store as s
from ml.dataset import DEST


def inspect_row(row):
    t = row["text"].lower()
    fields = {}
    for field, lex in {
        "amount": {
            1: ["one tablet", "oru maathirai"],
            2: ["two tablets", "rendu maathirai"],
            3: ["three tablets", "moonu maathirai"],
        },
        "unit": {"tablet": ["tablet", "maathirai"]},
        "food": {
            "before": ["before food", "saapadu mun"],
            "after": ["after food", "saapta apram"],
        },
        "pack": {"new": ["pack b", "pudhu pack"]},
        "time": {"morning": ["morning", "kaalai"], "evening": ["evening", "maalai"]},
        "stop": {"old": ["stop old pack", "pazhaya pack vendaam"]},
    }.items():
        hits = [key for key, forms in lex.items() if any(f in t for f in forms)]
        fields[field] = hits[0] if len(hits) == 1 else None
    dates = re.findall(r"\d{4}-\d{2}-\d{2}", t)
    assert len(dates) in (0, 2)
    fields["start"], fields["end"] = dates or [None, None]
    assert fields == row["labels"], row["id"]
    assert row["ambiguity"] == any(
        fields[k] is None for k in ["pack", "amount", "time", "unit", "stop"]
    )
    assert fields["stop"] == "old"
    if "half tablet" in t:
        assert fields["amount"] is None and fields["unit"] == "tablet"
    if "either pack" in t:
        assert fields["pack"] is None
    if "morning or evening" in t:
        assert fields["time"] is None


def audit():
    ref = json.loads((DEST / "evaluation.json").read_bytes())
    for file, digest in ref["hashes"].items():
        assert s.sha((DEST / file).read_bytes()) == digest
    train, test = (
        [
            json.loads(line)
            for line in (DEST / (part + ".jsonl")).read_bytes().splitlines()
        ]
        for part in ("train", "test")
    )
    for r in train + test:
        inspect_row(r)
    assert (len(train), len(test)) == (240, 60)
    with (DEST / "train.csv").open(encoding="utf-8", newline="") as f:
        data = list(csv.DictReader(f))
    assert [(x["instruction"], json.loads(x["response"])) for x in data] == [
        (r["text"], r["labels"]) for r in train
    ]
    assert len({r["text"] for r in train + test}) == 300
    assert not {r["group"] for r in train}.intersection(r["group"] for r in test)
    assert not {r["template"] for r in train}.intersection(r["template"] for r in test)
    report = dict(
        reviewer="Codex technical review of synthetic labels",
        humanReview=ref["humanReview"],
        fieldsChecked=2400,
        trainingRows=len(train),
        evaluationRows=len(test),
        reviewedScenarios=len(set(r["group"] for r in train + test)),
        hashes=ref["hashes"],
        omittedAmount=next(
            r
            for r in test
            if r["labels"]["time"] == "evening" and r["labels"]["unit"] is None
        ),
        errors=0,
    )
    (s.ROOT / "artifacts/label-audit.json").write_bytes(s.canon(report))
    return report


if __name__ == "__main__":
    print(audit()["fieldsChecked"], "label fields checked")

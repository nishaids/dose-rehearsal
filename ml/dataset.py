"""Freeze 300 authored synthetic combinations. Labels come from the generator's facts."""

from pathlib import Path
import itertools, json, csv
from backend.api import store as s
from backend.api.domain import extract

DEST = s.ROOT / "ml"
templates = [
    "{pack}, {qty}, {when}. {stop}. {food}.",
    "{stop}. {when}: {pack}; {qty}; {food}.",
    "{when} use {pack}. {qty}. {food}. {stop}.",
    "{food}. {pack}: {qty} at {when}. {stop}.",
    "{qty} from {pack}, {when}. {stop}. {food}.",
    "{pack} | {when} | {food} | {qty} | {stop}.",
    "{when}, {qty}, {pack}. {food}. {stop}.",
    "{stop}; {pack}; {food}. {qty}, {when}.",
    "{qty} ({pack}) {when}. {food}. {stop}.",
    "{food}, {when}: {qty} from {pack}. {stop}.",
]


def freeze():
    rows = []
    for group, t in enumerate(templates):
        for n in range(30):
            ta = (n + group) % 2
            amount = n % 3 + 1
            when = ["morning", "evening"][(n // 3) % 2]
            food = [None, "before", "after"][(n // 2) % 3]
            # Distinct combinations across the 30 underlying scenarios.
            if n in {18, 19, 26, 27, 28, 29, 14, 22, 23, 24}:
                amount, food = {
                    18: (1, "after"),
                    19: (2, "before"),
                    26: (3, "after"),
                    27: (1, "after"),
                    28: (2, "before"),
                    29: (3, None),
                    14: (1, "before"),
                    22: (3, "after"),
                    23: (1, None),
                    24: (2, None),
                }[n]
            quantity = (
                ["oru maathirai", "rendu maathirai", "moonu maathirai"]
                if ta
                else ["one tablet", "two tablets", "three tablets"]
            )[amount - 1]
            when_text = {"morning": "kaalai", "evening": "maalai"}[when] if ta else when
            pack = "pudhu pack" if ta else "pack B"
            stop = "pazhaya pack vendaam" if ta else "stop old pack"
            food_text = {
                None: "",
                "before": "saapadu mun" if ta else "before food",
                "after": "saapta apram" if ta else "after food",
            }[food]
            issue = False
            pack_label = "new"
            unit = "tablet"
            start = end = None
            if n % 10 == 0:
                quantity = ""
                amount = None
                unit = None
                issue = True
            if n % 10 == 1:
                pack = "either pack"
                pack_label = None
                issue = True
            if n % 10 == 2:
                when_text = "morning or evening"
                when = None
                issue = True
            if n % 10 == 3:
                quantity = "half tablet"
                amount = None
                issue = True
            if n % 10 == 4:
                when_text = ""
                when = None
                issue = True
            text = t.format(
                pack=pack, qty=quantity, when=when_text, stop=stop, food=food_text
            )
            if not quantity or not when_text or not food_text:
                fragments = [
                    x for x in [pack, quantity, when_text, food_text, stop] if x
                ]
                offset = group // 2 % len(fragments)
                parts = fragments[offset:] + fragments[:offset]
                text = [", ", ". ", " | ", "; ", " / "][group // 2].join(parts) + "."
            # Keep the original scenarios and training payload. Give the held-out
            # cases their own note styles, without reusing training templates.
            holdout = n in (1, 2, 3, 5, 9, 10)
            if holdout:
                dose = " ".join(x for x in [quantity, when_text, food_text] if x)
                text = [
                    f"Switch note: {stop}. Plan for {pack} — {dose}.",
                    f"Counter handoff — {pack}. {stop}. Schedule: {dose}.",
                    f"For {pack} the note reads {dose}. Change: {stop}.",
                    f"Update ({stop}) / {dose} / {pack}.",
                    f"Plan recorded as {dose} with {pack}. Also: {stop}.",
                    f"Replacement: {pack}. Instructions — {dose} ({stop}).",
                    f"Change first: {stop}. Then {pack} — {dose}.",
                    f"At handoff [{pack}] {dose}. Separate note: {stop}.",
                    f"{pack} on file. Schedule says {dose}. Change says {stop}.",
                    f"Recorded change — {stop}. New entry: {dose} ({pack}).",
                ][group]
            if n % 10 == 5:
                start = "2026-12-12"
                end = "2026-12-18"
                text += f" from {start} until {end}"
            labels = dict(
                pack=pack_label,
                amount=amount,
                unit=unit,
                time=when,
                food=food,
                stop="old",
                start=start,
                end=end,
            )
            rows.append(
                dict(
                    id=f"g{group}-{n}",
                    group=s.sha(s.canon(labels)),
                    split="test" if holdout else "train",
                    template=("handoff-" if holdout else "note-") + str(group),
                    text=text,
                    labels=labels,
                    ambiguity=issue,
                )
            )
    assert len({r["text"] for r in rows}) == 300
    assert len({r["group"] for r in rows}) == 30
    train, test = (
        [r for r in rows if r["split"] == name] for name in ("train", "test")
    )
    for key in ("text", "group"):
        assert not {r[key] for r in train}.intersection(r[key] for r in test)
    assert any(
        r["labels"]["time"] == "evening"
        and r["labels"]["amount"] is None
        and r["labels"]["unit"] is None
        for r in test
    )
    for split in ["train", "test"]:
        data = [r for r in rows if r["split"] == split]
        (DEST / (split + ".jsonl")).write_bytes(
            b"".join(s.canon(r) + b"\n" for r in data)
        )
    with (DEST / "train.csv").open("w", newline="", encoding="utf8") as f:
        w = csv.writer(f)
        w.writerow(["instruction", "response"])
        for r in rows:
            if r["split"] == "train":
                w.writerow([r["text"], json.dumps(r["labels"])])
    return rows


def evaluate(rows, fn):
    correct = fields = guesses = absent = missed = ambiguous = 0
    for r in rows:
        pred = fn(r["text"])
        for k, v in r["labels"].items():
            fields += 1
            correct += pred["fields"].get(k) == v
            absent += v is None
            guesses += v is None and pred["fields"].get(k) != None
        ambiguous += r["ambiguity"]
        missed += r["ambiguity"] and not pred["issues"]
    return dict(
        fieldExact=[correct, fields],
        unsupportedGuesses=[guesses, absent],
        missedAmbiguities=[missed, ambiguous],
    )


if __name__ == "__main__":
    rows = freeze()
    r = {
        "baseline": evaluate([x for x in rows if x["split"] == "test"], extract),
        "base": None,
        "adapted": None,
        "humanReview": "pending",
        "hashes": {
            f: s.sha((DEST / f).read_bytes())
            for f in ["train.jsonl", "test.jsonl", "train.csv"]
        },
    }
    (DEST / "evaluation.json").write_bytes(s.canon(r))
    print(r)

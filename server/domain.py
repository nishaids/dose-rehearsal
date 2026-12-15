import re
from datetime import date
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Draft(Strict):
    doctor: str = Field(min_length=1, max_length=2000)
    pharmacist: str = Field(max_length=2000)
    clarification: str = Field(default="", max_length=2000)
    clarified_by: str = Field(default="", max_length=100)
    pack: Literal["new", "old"] | None = None
    amount: int | None = Field(default=None, ge=1, le=3, strict=True)
    time: Literal["morning", "evening"] | None = None
    food: Literal["after", "before"] | None = None
    start: date | None = None
    end: date | None = None
    clock: str | None = Field(default=None, pattern=r"^(?:[01]\d|2[0-3]):[0-5]\d$")
    script: str = Field(min_length=1, max_length=1400)
    audio: str = Field(pattern="^[a-f0-9]{64}$")

    @model_validator(mode="after")
    def dates(self):
        if self.start and self.end and self.end < self.start:
            raise ValueError("End precedes start")
        return self


AMOUNTS = {
    "one": 1,
    "oru": 1,
    "1": 1,
    "two": 2,
    "rendu": 2,
    "2": 2,
    "three": 3,
    "moonu": 3,
    "3": 3,
}
patterns = {
    "pack": {
        "new": r"\b(?:pack b|new pack|pudhu pack|circle pack)\b",
        "old": r"\b(?:use|take) (?:the )?(?:old pack|pack a)\b",
    },
    "time": {
        "morning": r"\b(morning|kaalai|kalai)\b",
        "evening": r"\b(evening|maalai|malai)\b",
    },
    "food": {
        "after": r"\b(after (?:food|meals?)|saapta apram)\b",
        "before": r"\b(before (?:food|meals?)|saapadu mun)\b",
    },
    "amount": {
        v: r"\b(?:"
        + "|".join(w for w, n in AMOUNTS.items() if n == v)
        + r")\s+(?:whole )?(?:tablet|maathirai|mathirai)s?\b"
        for v in (1, 2, 3)
    },
    "unit": {"tablet": r"\b(tablets?|maathirai|mathirai)\b"},
    "stop": {
        "old": r"\b(stop (?:the )?(?:old pack|pack a)|replace (?:the )?old pack|pazhaya pack vendaam)\b"
    },
}


def matches_value(expected, observed):
    return expected is not None and type(expected) is type(observed) and expected == observed


def extract(text, proposed=None):
    """Local spans first. A proposed model value is kept only when a span supports it."""
    fields = {}
    evidence = {}
    issues = []
    for key, choices in patterns.items():
        hits = [
            (value, m)
            for value, pat in choices.items()
            for m in re.finditer(pat, text, re.I)
        ]
        evidence[key] = [
            {"value": v, "quote": m.group(), "start": m.start(), "end": m.end()}
            for v, m in hits
        ]
        vals = {v for v, _ in hits}
        fields[key] = next(iter(vals)) if len(vals) == 1 else None
        if len(vals) > 1:
            issues.append("Conflicting " + key)
    for key, pat in {
        "start": r"(?:from|start) (\d{4}-\d\d-\d\d)",
        "end": r"(?:until|through|end) (\d{4}-\d\d-\d\d)",
    }.items():
        hits = list(re.finditer(pat, text, re.I))
        fields[key] = hits[0][1] if len(hits) == 1 else None
        evidence[key] = [
            {"value": m[1], "quote": m[0], "start": m.start(), "end": m.end()} for m in hits
        ]
        if len(hits) > 1:
            issues.append("Conflicting " + key)
    for key in ["pack", "amount", "time", "unit", "stop"]:
        if fields[key] is None:
            issues.append("Confirm " + key)
    if re.search(
        r"\b(prn|as needed|taper|half|quarter|mg|ml|capsule|both|either|twice|not|continue|except|alternate|unclear|unknown|pack [c-z]|\d+/\d+|\d+\.\d+|four|five|\d{2,} tablets?)\b",
        text,
        re.I,
    ):
        issues.append("Unsupported or ambiguous instruction")
    # A numeric suffix in a decimal, range or fraction is not a supported tablet count.
    quantities = re.sub(r"\b\d{4}-\d{2}-\d{2}\b", " ", text)
    if re.search(r"(?:\d\s*[-–—/.,]\s*\d|[.,]\d+\s*tablets?|\d+\s*(?:mcg|µg|mg|ml|g|iu)\b)", quantities, re.I):
        fields["amount"] = None
        issues.append("Unsupported quantity or unit")
    if re.search(r"\b(?:no|never|omit|hold|avoid|skip|except|without|stop (?:the )?(?:new pack|pack b)|do not|don['’]t|discontinue)\b", text, re.I):
        issues.append("Unsupported negative statement")
    for key in ("start", "end"):
        if fields[key]:
            try:
                date.fromisoformat(fields[key])
            except ValueError:
                fields[key] = None
                issues.append("Unsupported calendar date")
    if fields["start"] and fields["end"] and fields["end"] < fields["start"]:
        issues.append("Conflicting schedule dates")
    # Model output is a claim, never an override. Preserve conflicts and abstentions.
    if proposed is not None:
        if not isinstance(proposed, dict) or proposed.keys() - fields.keys():
            issues.append("Unsupported prediction structure. Transcribe before review.")
        else:
            for key, value in proposed.items():
                if value is None:
                    continue
                if not (matches_value(fields[key], value)
                        and any(matches_value(span.get("value"), value) for span in evidence[key])):
                    issues.append("Untraceable " + key + ". Transcribe the instruction before review.")
    return {
        "fields": fields,
        "evidence": evidence,
        "issues": issues,
        "engine": "Local keyword baseline",
    }


IDENTITY_FIELDS = (
    "identifier",
    "name",
    "ingredient",
    "brand",
    "formulation",
    "strength",
    "unit",
    "route",
)


def identity_check(prescribed, dispensed):
    """Compare a dispensed product with the prescription and quarantine doubt.

    A correct ingredient with a different formulation, strength, unit or route is
    still a wrong product. Missing attributes are never treated as a match.
    """
    if not prescribed or not dispensed:
        return {
            "state": "uncertain",
            "differing": [],
            "missing": list(IDENTITY_FIELDS),
            "quarantine": True,
            "reason": "Product identity is incomplete",
        }
    missing = [k for k in IDENTITY_FIELDS if dispensed.get(k) in (None, "")]
    differing = [
        k
        for k in IDENTITY_FIELDS
        if k not in missing
        and str(dispensed.get(k)).casefold().strip()
        != str(prescribed.get(k)).casefold().strip()
    ]
    if missing:
        return {
            "state": "uncertain",
            "differing": differing,
            "missing": missing,
            "quarantine": True,
            "reason": "Unread product attribute",
        }
    if differing:
        same_ingredient = str(prescribed.get("ingredient")).casefold().strip() == str(
            dispensed.get("ingredient")
        ).casefold().strip()
        formulation = any(
            k in differing for k in ("formulation", "strength", "unit", "route")
        )
        return {
            "state": "mismatch",
            "differing": differing,
            "missing": [],
            "quarantine": True,
            "reason": "Correct ingredient, wrong formulation or strength"
            if same_ingredient and formulation
            else "Dispensed product does not match the prescription",
        }
    return {
        "state": "match",
        "differing": [],
        "missing": [],
        "quarantine": False,
        "reason": "",
    }


RECONCILE = "Clarification changes or omits source "


def source_diff(d):
    """Source facts that a clarification drops or changes, with the original quote."""
    if not (d.clarification and d.clarified_by):
        return []
    source = extract(d.doctor + "\n" + d.pharmacist)
    plan = extract(d.clarification)["fields"]
    out = []
    for key, prior in source["fields"].items():
        now = plan.get(key)
        if prior is None or prior == now:
            continue
        quotes = [span["quote"] for span in source["evidence"].get(key, [])]
        out.append(
            {
                "field": key,
                "source": prior,
                "clarification": now,
                "quote": quotes[0] if quotes else "",
            }
        )
    return out


def blocking(d, reconciliation=None):
    """Issues that still stop review. A recorded reconciliation covers only its exact diff."""
    result = check(d)
    issues = list(result["issues"])
    if reconciliation and reconciliation.get("facts") == result["sourceDiff"]:
        issues = [m for m in issues if not m.startswith(RECONCILE)]
    return issues, result


def unmapped(text, result):
    """Check all unconsumed characters, including original instructions before clarification."""
    covered = list(text)
    for spans in result["evidence"].values():
        for span in spans:
            covered[span["start"]:span["end"]] = " " * (span["end"] - span["start"])
    remainder = re.sub(
        r"\b(?:use|take|the|at|in|from|and|only|each|every|day|daily|of)\b",
        " ", "".join(covered), flags=re.I)
    return bool(re.search(r"[^\s.,;:]", remainder))


def untraceable(result):
    """Fields whose value has no matching source span. A value without a quote is a guess."""
    missing = []
    for key, value in result["fields"].items():
        if value is None:
            continue
        spans = result["evidence"].get(key, [])
        if not any(
            matches_value(span.get("value"), value)
            for span in spans
        ):
            missing.append(key)
    return missing


REQUIRED_FIELDS = ("pack", "amount", "time")
OPTIONAL_FIELDS = ("food", "start", "end")


def completeness(result):
    """Per-field report. A high average must never hide one unresolved field."""
    fields = {}
    for key in REQUIRED_FIELDS + OPTIONAL_FIELDS:
        value = result["fields"].get(key)
        spans = [
            span
            for span in result["evidence"].get(key, [])
            if value is not None
            and matches_value(span.get("value"), value)
        ]
        fields[key] = {
            "value": value,
            "resolved": value is not None and bool(spans),
            "spans": len(spans),
        }
    missing = [k for k in REQUIRED_FIELDS if not fields[k]["resolved"]]
    optional = [k for k in OPTIONAL_FIELDS if not fields[k]["resolved"]]
    resolved = sum(1 for k in fields if fields[k]["resolved"])
    return {
        "fields": fields,
        "required": list(REQUIRED_FIELDS),
        "missing": missing,
        "optionalMissing": optional,
        "resolved": resolved,
        "total": len(fields),
        "confidence": round(resolved / len(fields), 2),
    }


def check(d):
    resolved = bool(d.clarification and d.clarified_by)
    text = d.clarification if resolved else d.doctor + "\n" + d.pharmacist
    result = extract(text)
    result["sourceDiff"] = source_diff(d)
    if resolved:
        source = extract(d.doctor + "\n" + d.pharmacist)
        result["sourceEvidence"] = source["evidence"]
        # Separate lines prevent the end of one author's instruction completing another's.
        for role, original in (("prescriber", d.doctor), ("pharmacy", d.pharmacist)):
            if original and unmapped(original, extract(original)):
                result["issues"].append("Unmapped " + role + " source. Verify the original before review.")
        for item in result["sourceDiff"]:
            result["issues"].append(
                RECONCILE
                + item["field"]
                + ": source says "
                + str(item["source"])
                + (" (\"" + item["quote"] + "\")" if item["quote"] else "")
                + ", the clarification does not. Record why it changes."
            )
        if any(
            msg.startswith(("Conflicting", "Unsupported")) for msg in source["issues"]
        ):
            result["issues"].append(
                "Resolve conflicting or unsupported original instructions before approval"
            )
    for key in untraceable(result):
        result["issues"].append(
            "Untraceable " + key + ". Transcribe the instruction before review."
        )
    report = completeness(result)
    result["completeness"] = report
    for key in report["missing"]:
        result["issues"].append(
            "Unresolved " + key + ". Record a confirmed value before release."
        )
    for key in ["pack", "amount", "time", "food", "start", "end"]:
        val = getattr(d, key)
        if isinstance(val, date):
            val = val.isoformat()
        if val != result["fields"][key]:
            result["issues"].append("Source does not support " + key)
    if d.pack != "new":
        result["issues"].append("Confirm replacement pack mapping")
    if unmapped(text, result):
        result["issues"].append(
            "Unmapped instruction. Record a complete fixed-schedule clarification."
        )
    if d.clock and d.time and ((int(d.clock[:2]) < 12) != (d.time == "morning")):
        result["issues"].append("Clock conflicts with the confirmed time of day")
    if bool(d.clarification) != bool(d.clarified_by):
        result["issues"].append("Identify the clarifying professional and instruction")
    result["decision"] = "hold" if result["issues"] else "review"
    return result


def score(plan, choice, amount, time):
    if choice in ("skip", "unsure"):
        return [choice]
    out = {"both": ["extra_old_pack"], "old": ["wrong_pack"], "new": []}[choice].copy()
    if amount != plan["amount"]:
        out.append("wrong_amount")
    if time != plan["time"]:
        out.append("wrong_time")
    return out


class Attempt(Strict):
    choice: Literal["new", "old", "both", "unsure", "skip"]
    amount: int | None = Field(default=None, ge=1, le=3, strict=True)
    time: Literal["morning", "evening"] | None = None

    @model_validator(mode="after")
    def complete(self):
        if self.choice not in ("skip", "unsure") and (
            self.amount is None or self.time is None
        ):
            raise ValueError("Complete the attempt")
        return self

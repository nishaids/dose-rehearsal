"""Generate occurrences from reviewed fields and compare package text."""
import re
import unicodedata
import uuid
from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


from .prescription_models import Approval, Extraction, PackageRead

DAILY = {"once_daily": 1, "twice_daily": 2, "three_times_daily": 3, "four_times_daily": 4}
WEEKDAYS = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
COMPLETION_WINDOW = timedelta(hours=4)
CORE = ("medicine_name_as_written", "strength", "dosage_form", "dose_quantity", "dose_unit")


def normalize(value):
    return " ".join(unicodedata.normalize("NFC", value or "").casefold().split())


def strength(value, unit):
    value = normalize(value)
    if re.fullmatch(r"[\d.,]+", value):
        return f"{value} {normalize(unit)}" if normalize(unit) else None
    return value or None


def normalize_draft(draft: Extraction):
    if not draft.readable:
        draft.medications = []
    for med in draft.medications:
        fields = set(med.uncertain_fields)
        if med.frequency_type == "unclear":
            fields.add("frequency_type")
        fields.update(key for key in CORE if not getattr(med, key))
        fields.update(key for key, score in med.field_confidence.items() if score < 0.75)
        med.uncertain_fields = sorted(fields)
        med.needs_review = med.needs_review or bool(fields) or med.confidence < 0.75
    return draft


def review_plan(review: Approval):
    try:
        ZoneInfo(review.timezone)
    except (ZoneInfoNotFoundError, ValueError) as exc:
        raise ValueError("Select a valid IANA time zone") from exc
    result = []
    aliases = {}
    for index, med in enumerate(review.medications, 1):
        def require(condition, detail):
            if not condition:
                raise ValueError(f"Medicine {index} — {detail}")

        require(not med.needs_review and not med.uncertain_fields, "Resolve the review flags")
        require(all(normalize(str(getattr(med, name) or "")) for name in CORE), "Verify name, strength, dosage form and dose")
        require(not re.fullmatch(r"[\d.,]+", normalize(med.strength)) or normalize(med.strength_unit), "Verify the strength unit")
        require(med.frequency_type != "unclear", "Verify the frequency")
        require(not (med.start_date and med.end_date and med.end_date < med.start_date), "End date precedes start date")
        require(not med.treatment_duration_raw or med.duration_days or med.end_date, "Verify the treatment end date or duration")
        end = med.end_date
        if med.duration_days:
            require(med.start_date, "A reviewed duration needs a start date")
            try:
                calculated = med.start_date + timedelta(days=med.duration_days - 1)
            except OverflowError as exc:
                raise ValueError("Treatment duration exceeds the supported calendar") from exc
            require(not end or end == calculated, "Duration conflicts with the end date")
            end = calculated
        frequency = med.frequency_type
        require(frequency != "weekly" or med.weekday, "Verify the weekday")
        require(frequency != "every_n_days" or (med.start_date and med.interval_days), "Verify the interval and its start date")
        require(frequency != "specific_dates" or med.specific_dates, "Verify the scheduled dates")
        require(len(set(med.specific_dates)) == len(med.specific_dates), "Remove duplicate dates")
        require(all((not med.start_date or day >= med.start_date) and (not end or day <= end) for day in med.specific_dates), "Specific dates conflict with treatment dates")
        clocks = med.clock_times
        labels = med.timing_slots
        if clocks and labels:
            require(len(clocks) == len(labels), "Pair each explicit time with one timing slot")
        if labels and not clocks:
            require(all(label in review.slot_clocks for label in labels), "Confirm a clock time for each named slot")
            clocks = [review.slot_clocks[label] for label in labels]
        if frequency == "prn":
            require(med.instructions_raw and not (clocks or labels), "Clarify as-needed instructions separately from any schedule")
        elif frequency == "meal_based":
            require(labels, "Verify the meal or bedtime slots")
        elif frequency in DAILY:
            require(len(clocks) == DAILY[frequency], "Confirm one clock time for each daily administration")
        else:
            require(clocks, "Confirm at least one clock time")
        require(len(set(clocks)) == len(clocks), "Clock times must be distinct")
        require(not labels or len(set(labels)) == len(labels), "Timing slots must be distinct")
        record = med.model_dump(mode="json")
        record.update(
            id=str(uuid.uuid4()), end_date=end.isoformat() if end else None,
            schedule=[{"time": clock, "slot": labels[i] if labels else clock} for i, clock in enumerate(clocks)],
        )
        canonical = normalize(med.generic_name or med.medicine_name_as_written)
        names = [med.medicine_name_as_written, med.generic_name, med.brand_name, *med.aliases]
        record["canonical"] = canonical
        for name in filter(None, map(normalize, names)):
            if aliases.setdefault(name, canonical) != canonical:
                raise ValueError("A reviewed alias points to more than one medicine")
        result.append(record)
    return result


def local_instant(day, clock, zone):
    """Use the first fall-back occurrence and shift spring gaps forward."""
    wall = datetime.combine(day, time.fromisoformat(clock))
    return wall.replace(tzinfo=zone, fold=0).astimezone(timezone.utc)


def occurrences(med, zone, day):
    start = date.fromisoformat(med["start_date"]) if med["start_date"] else None
    end = date.fromisoformat(med["end_date"]) if med["end_date"] else None
    if (start and day < start) or (end and day > end):
        return
    freq = med["frequency_type"]
    if freq == "prn":
        return
    if freq == "weekly" and WEEKDAYS[day.weekday()] != med["weekday"]:
        return
    if freq == "every_n_days" and (day - start).days % med["interval_days"]:
        return
    if freq == "specific_dates" and day.isoformat() not in med["specific_dates"]:
        return
    for rule in med["schedule"]:
        due = local_instant(day, rule["time"], zone)
        yield rule, due.timestamp(), (due + COMPLETION_WINDOW).timestamp()


def one_edit(left, right):
    """A near-name is review evidence only."""
    if min(len(left), len(right)) < 6 or abs(len(left) - len(right)) > 1:
        return False
    if len(left) == len(right):
        return sum(a != b for a, b in zip(left, right)) == 1
    short, long = sorted((left, right), key=len)
    i = next((i for i, a in enumerate(short) if a != long[i]), len(short))
    return short == long[:i] + long[i + 1:]


def match(read: PackageRead, expected, target):
    def verdict(color, reason, *, retake=False, candidates=(), alias=False):
        return {
            "overall_verdict": color, "reason_code": reason, "needs_retake": retake,
            "ambiguous_candidate_ids": list(candidates), "alias_match_used": alias,
        }

    if read.retake_reason_code == "multiple_packages":
        return verdict("amber", "multiple_packages", retake=True)
    if not read.readable:
        return verdict("amber", "unreadable", retake=True)
    package = read.extracted

    def confident(key, threshold):
        return bool(getattr(package, key)) and key not in package.uncertain_fields and min(
            package.confidence, package.field_confidence.get(key, package.confidence)
        ) >= threshold

    tags = {
        normalize(getattr(package, key)): key
        for key in ("generic_name", "brand_name") if confident(key, 0.75)
    }
    if not tags or read.needs_retake or any(
        getattr(package, key) and not confident(key, 0.75)
        for key in ("generic_name", "brand_name")
    ):
        return verdict("amber", "low_confidence_extraction", retake=True)
    candidates = []
    near = False
    for occurrence, med in expected:
        names = set(filter(None, map(normalize, [
            med["medicine_name_as_written"], med["generic_name"], med["brand_name"], *med["aliases"],
        ])))
        if tags.keys() <= names:
            candidates.append((occurrence, med))
        elif tags.keys() & names or any(one_edit(a, b) for a in tags for b in names):
            near = True
    if len(candidates) > 1 or near:
        return verdict("amber", "ambiguous_candidates", candidates=(m["id"] for _, m in candidates))
    if not candidates:
        return verdict("red", "name_not_in_plan")
    occurrence, med = candidates[0]
    if occurrence != target:
        return verdict("red", "different_session_medicine")
    separate_unit = bool(re.fullmatch(r"[\d.,]+", normalize(package.strength)))
    known_unit = not separate_unit or confident("strength_unit", 0.75)
    has_strength = confident("strength", 0.75) and known_unit
    has_form = confident("dosage_form", 0.75)
    if has_strength and strength(package.strength, package.strength_unit) != strength(med["strength"], med["strength_unit"]):
        return verdict("red", "strength_mismatch")
    if has_form and normalize(package.dosage_form) != normalize(med["dosage_form"]):
        return verdict("red", "dosage_form_mismatch")
    if not has_strength or not has_form:
        return verdict("amber", "strength_unreadable" if not has_strength else "low_confidence_extraction", retake=True)
    return verdict("green", "full_match", alias=normalize(med["medicine_name_as_written"]) not in tags)

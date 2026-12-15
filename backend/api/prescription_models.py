"""Structured transcription and reviewer inputs for the fictional workflow."""
from datetime import date
from typing import Annotated, Literal

from pydantic import ConfigDict, Field

from .domain import Strict

Frequency = Literal[
    "once_daily", "twice_daily", "three_times_daily", "four_times_daily",
    "meal_based", "weekly", "every_n_days", "specific_dates", "prn", "unclear",
]
Slot = Literal["breakfast", "lunch", "dinner", "bedtime", "morning", "afternoon", "evening", "night"]
Weekday = Literal["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
Clock = Annotated[str, Field(pattern=r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")]
Score = Annotated[float, Field(ge=0, le=1, strict=True)]
ShortText = Annotated[str, Field(max_length=200)]
RawText = Annotated[str, Field(max_length=8000)]


class ExactExtraction(Strict):
    model_config = ConfigDict(str_strip_whitespace=False)


class Medication(ExactExtraction):
    medicine_name_as_written: ShortText | None = None
    generic_name: ShortText | None = None
    brand_name: ShortText | None = None
    strength: ShortText | None = None
    strength_unit: ShortText | None = None
    dosage_form: ShortText | None = None
    dose_quantity: float | None = Field(default=None, gt=0, strict=True)
    dose_unit: ShortText | None = None
    frequency_type: Frequency = "unclear"
    timing_slots: list[Slot] = Field(default_factory=list, max_length=8)
    clock_times: list[Clock] = Field(default_factory=list, max_length=8)
    weekday: Weekday | None = None
    interval_days: int | None = Field(default=None, gt=0, strict=True)
    specific_dates: list[date] = Field(default_factory=list, max_length=366)
    meal_relation: Literal["before_food", "after_food", "with_food", "empty_stomach", "not_specified"] = "not_specified"
    start_date: date | None = None
    end_date: date | None = None
    treatment_duration_raw: RawText | None = None
    instructions_raw: RawText | None = None
    confidence: Score = 0
    field_confidence: dict[str, Score] = Field(default_factory=dict, max_length=30)
    uncertain_fields: list[ShortText] = Field(default_factory=list, max_length=40)
    needs_review: bool = True


class Extraction(ExactExtraction):
    readable: bool
    medications: list[Medication] = Field(max_length=40)
    prescriber_notes_raw: RawText | None = None


class PackageText(Strict):
    brand_name: ShortText | None = None
    generic_name: ShortText | None = None
    strength: ShortText | None = None
    strength_unit: ShortText | None = None
    dosage_form: ShortText | None = None
    manufacturer: ShortText | None = None
    confidence: Score = 0
    field_confidence: dict[str, Score] = Field(default_factory=dict, max_length=10)
    uncertain_fields: list[ShortText] = Field(default_factory=list, max_length=10)


class PackageRead(Strict):
    readable: bool
    needs_retake: bool
    retake_reason_code: Literal["glare", "partial_occlusion", "too_far", "wrong_angle", "multiple_packages", "blank_frame"] | None = None
    extracted: PackageText


class ApprovedMedication(Medication):
    aliases: list[ShortText] = Field(default_factory=list, max_length=20)
    duration_days: int | None = Field(default=None, ge=1, le=3660, strict=True)


class Approval(Strict):
    revision: int = Field(ge=0)
    timezone: ShortText
    verified: Literal[True]
    slot_clocks: dict[Slot, Clock] = Field(default_factory=dict)
    medications: list[ApprovedMedication] = Field(min_length=1, max_length=40)

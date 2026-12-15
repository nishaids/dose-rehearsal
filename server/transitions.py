"""A review-only v2 projection. There is deliberately no bridge to the v1 signer."""

from collections import defaultdict
from datetime import date
from typing import Annotated, Literal
from uuid import UUID

from pydantic import Field, model_validator
from .domain import Strict, identity_check
from .store import canon, sha

Text = Annotated[str, Field(min_length=1, max_length=120)]
DecimalText = Annotated[
    str, Field(pattern=r"^(?:[1-9][0-9]{0,5}(?:\.[0-9]{1,4})?|0\.(?:[0-9]{0,3}[1-9]))$")
]
Digest = Annotated[str, Field(pattern="^[0-9a-f]{64}$")]
Clock = Annotated[str, Field(pattern=r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")]


class Product(Strict):
    identifier: Text
    name: Text
    ingredient: Text
    brand: Text
    formulation: Text
    strength: DecimalText
    unit: Literal["mg", "g", "mcg"]
    route: Literal["oral", "ophthalmic", "inhaled", "injection"]

    @property
    def fingerprint(self):
        return sha(canon(self.model_dump()))


class Pack(Strict):
    product_hash: Digest
    revision: int = Field(strict=True, gt=0)
    front: Digest
    back: Digest
    barcode: Text | None = None

    @model_validator(mode="after")
    def distinct(self):
        if self.front == self.back:
            raise ValueError("Separate front and back captures required")
        return self


class Medicine(Strict):
    line: UUID
    product: Product | None
    package: Pack | None = None
    state: Literal["active", "suspended", "discontinued"]
    amount: DecimalText
    unit: Literal["tablet", "mL", "drop", "puff"]
    times: list[Clock] = Field(min_length=1, max_length=24)
    food: Literal["after", "before"] | None = None
    source: Digest
    start: date | None = None
    end: date | None = None
    weekdays: list[Annotated[int, Field(strict=True, ge=1, le=7)]] = Field(
        default_factory=lambda: list(range(1, 8)), min_length=1, max_length=7
    )

    def events(self, day):
        if (
            self.state != "active"
            or day.isoweekday() not in self.weekdays
            or (self.start and day < self.start)
            or (self.end and day > self.end)
        ):
            return []
        return list(self.times)

    @model_validator(mode="after")
    def validate_line(self):
        if self.start and self.end and self.end < self.start:
            raise ValueError("End precedes start")
        if sorted(set(self.weekdays)) != self.weekdays:
            raise ValueError("Select each weekday once, Monday to Sunday")
        if sorted(set(self.times)) != self.times:
            raise ValueError("Explicit unique events in local time order required")
        if self.package and (
            not self.product or self.package.product_hash != self.product.fingerprint
        ):
            raise ValueError("Reverify this package against the exact product")
        return self


class Plan(Strict):
    schemaVersion: Literal["transition-v2"]
    clinic: UUID
    patient: UUID
    revision: int = Field(strict=True, ge=1)
    zone: Literal["Asia/Kolkata"]
    medications: list[Medicine] = Field(min_length=1, max_length=64)

    @model_validator(mode="after")
    def unique(self):
        if len({m.line for m in self.medications}) != len(self.medications):
            raise ValueError("Duplicate medication line")
        return self


class Comparison(Strict):
    previous: Plan
    current: Plan

    @model_validator(mode="after")
    def continuity(self):
        p, c = self.previous, self.current
        if (p.clinic, p.patient, p.revision + 1) != (c.clinic, c.patient, c.revision):
            raise ValueError("Wrong patient, clinic or revision")
        if {m.line for m in p.medications} - {m.line for m in c.medications}:
            raise ValueError("Omitted medicine. Record its status explicitly.")
        return self

    def review(self):
        before = {m.line: m for m in self.previous.medications}
        ingredients = defaultdict(list)
        edges = []
        for m in self.current.medications:
            old = before.get(m.line)
            flags = []
            changes = []
            identity = None
            p = m.product
            if not p:
                flags.append("unresolved_identity")
            else:
                if m.state == "active":
                    ingredients[" ".join(p.ingredient.casefold().split())].append(
                        str(m.line)
                    )
                if (
                    p.route != "oral"
                    or p.formulation.casefold() != "tablet"
                    or m.unit != "tablet"
                    or "." in m.amount
                ):
                    flags.append("unsupported_instruction")
                if not m.package:
                    flags.append("missing_pack_views")
                else:
                    flags.append("professional_verification_required")
            if not old:
                changes.append("started" if m.state == "active" else m.state)
            else:
                if old.state != m.state:
                    changes.append("resumed" if m.state == "active" else m.state)
                if (m.amount, m.unit) != (old.amount, old.unit):
                    changes.append("dosage")
                if m.times != old.times:
                    changes.append("timing")
                if (m.start, m.end) != (old.start, old.end):
                    changes.append("duration")
                if m.weekdays != old.weekdays:
                    changes.append("recurrence")
                if m.food != old.food:
                    changes.append("food")
                if p and old.product:
                    q = old.product
                    if (p.identifier, p.name, p.brand, p.ingredient) != (
                        q.identifier,
                        q.name,
                        q.brand,
                        q.ingredient,
                    ):
                        changes.append("replacement")
                    if (p.strength, p.unit) != (q.strength, q.unit):
                        changes.append("strength")
                    if p.route != q.route:
                        changes.append("route")
                    if p.formulation != q.formulation:
                        changes.append("formulation")
                    if p.identifier == q.identifier and p != q:
                        flags.append("inconsistent_product_identifier")
                    identity = identity_check(
                        q.model_dump(mode="json"), p.model_dump(mode="json")
                    )
                    if identity["quarantine"]:
                        flags.append("quarantine_product")
                    if identity["state"] == "mismatch" and any(
                        k in identity["differing"]
                        for k in ("formulation", "strength", "unit", "route")
                    ):
                        flags.append("wrong_formulation")
                elif p != old.product:
                    changes.append("identity")
                if old.package != m.package:
                    changes.append("packaging")
                    if (
                        old.package
                        and m.package
                        and m.package.revision <= old.package.revision
                    ):
                        flags.append("stale_pack_revision")
            edges.append(
                dict(
                    line=str(m.line),
                    state=m.state,
                    changes=changes or ["continued"],
                    flags=flags,
                    identity=identity,
                    previous=old.model_dump(mode="json") if old else None,
                    current=m.model_dump(mode="json"),
                )
            )
        duplicates = [ids for ids in ingredients.values() if len(ids) > 1]
        duplicate_ids = {key for group in duplicates for key in group}
        for edge in edges:
            if edge["line"] in duplicate_ids:
                edge["flags"].append("possible_duplicate_ingredient")
        return dict(
            exercises=exercise_drafts(edges),
            issuable=False,
            interaction_check="unavailable",
            verification="professional review pending",
            potential_duplicates=duplicates,
            transitions=edges,
        )


def exercise_drafts(edges):
    """Draft only. No line may become patient-facing solely because it was parsed."""
    drafts = []
    for edge in edges:
        new = edge["current"]
        previous = edge["previous"]
        if not new["product"] or new["state"] == "suspended":
            continue

        def add(concept, target, prior=None):
            drafts.append(
                dict(
                    line=edge["line"],
                    concept=concept,
                    target=target,
                    previous=prior,
                    source=new["source"],
                    status="review_required",
                )
            )

        if new["state"] == "discontinued":
            add("discontinued", new["product"]["identifier"])
            continue
        if "unsupported_instruction" in edge["flags"]:
            continue
        old = (previous or {}).get("product") or {}
        add(
            "replacement" if "replacement" in edge["changes"] else "selection",
            new["product"]["identifier"],
            old.get("identifier"),
        )
        add("strength", [new["product"]["strength"], new["product"]["unit"]])
        add("amount", [new["amount"], new["unit"]])
        add("timing", new["times"], (previous or {}).get("times"))
        if new["food"]:
            add("food", new["food"])
        if new["start"] or new["end"]:
            add("duration", [new["start"], new["end"]])
        if len(new["weekdays"]) != 7:
            add("recurrence", new["weekdays"])
    return drafts

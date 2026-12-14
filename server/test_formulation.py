import json

import pytest

from . import store as s
from .domain import identity_check
from .test_acceptance import env
from .transitions import Comparison

PRESCRIBED = {
    "identifier": "SIM-C",
    "name": "Practice C",
    "ingredient": "Synthetic beta",
    "brand": "Fictional C",
    "formulation": "tablet",
    "strength": "1",
    "unit": "mg",
    "route": "oral",
}


def test_same_product_matches():
    assert identity_check(PRESCRIBED, dict(PRESCRIBED)) == {
        "state": "match",
        "differing": [],
        "missing": [],
        "quarantine": False,
        "reason": "",
    }


@pytest.mark.parametrize(
    "change,field",
    [
        ({"strength": "2"}, "strength"),
        ({"formulation": "capsule"}, "formulation"),
        ({"unit": "g"}, "unit"),
        ({"route": "injection"}, "route"),
    ],
)
def test_correct_drug_wrong_formulation_is_quarantined(change, field):
    check = identity_check(PRESCRIBED, {**PRESCRIBED, **change})
    assert check["state"] == "mismatch"
    assert check["differing"] == [field]
    assert check["quarantine"] is True
    assert check["reason"] == "Correct ingredient, wrong formulation or strength"


def test_lookalike_name_with_other_ingredient_is_quarantined():
    check = identity_check(
        PRESCRIBED,
        {**PRESCRIBED, "ingredient": "Synthetic epsilon", "brand": "Fictional C"},
    )
    assert check["state"] == "mismatch"
    assert check["differing"] == ["ingredient"]
    assert check["quarantine"] is True
    assert check["reason"] == "Dispensed product does not match the prescription"


@pytest.mark.parametrize("field", ["strength", "formulation", "identifier"])
def test_missing_attribute_is_never_a_match(field):
    check = identity_check(PRESCRIBED, {**PRESCRIBED, field: ""})
    assert check["state"] == "uncertain"
    assert check["missing"] == [field]
    assert check["quarantine"] is True
    assert check["reason"] == "Unread product attribute"


def test_empty_product_is_quarantined():
    check = identity_check(PRESCRIBED, None)
    assert check["state"] == "uncertain" and check["quarantine"] is True
    assert check["reason"] == "Product identity is incomplete"


def test_review_flags_the_lookalike_line(env):
    example = json.loads((s.FIX / "transitions.json").read_bytes())
    example["current"]["medications"][1]["product"]["strength"] = "2"
    report = Comparison.model_validate(example).review()
    edge = report["transitions"][1]
    assert edge["changes"] == ["strength"]
    assert edge["identity"]["state"] == "mismatch"
    assert edge["identity"]["differing"] == ["strength"]
    for flag in ("quarantine_product", "wrong_formulation", "inconsistent_product_identifier"):
        assert flag in edge["flags"]
    assert not report["issuable"]


def test_unmodified_transitions_have_no_formulation_flag(env):
    example = json.loads((s.FIX / "transitions.json").read_bytes())
    report = Comparison.model_validate(example).review()
    assert "wrong_formulation" not in report["transitions"][1]["flags"]
    assert report["transitions"][1]["identity"]["state"] == "match"

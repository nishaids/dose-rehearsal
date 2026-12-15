import json
import pytest
from pydantic import ValidationError
from .transitions import Comparison, Product
from . import store as s
from .test_acceptance import env


@pytest.fixture
def example():
    return json.loads((s.FIX / "transitions.json").read_bytes())


def test_demo_contract(example):
    schema = json.loads((s.ROOT / "contracts/transition-v2.schema.json").read_bytes())
    assert Comparison.model_json_schema() == schema
    report = Comparison.model_validate(example).review()
    assert [x["changes"] for x in report["transitions"]] == [
        ["replacement"],
        ["continued"],
        ["discontinued"],
        ["started"],
    ]
    assert not report["issuable"] and report["interaction_check"] == "unavailable"


@pytest.mark.parametrize(
    "key", ["clinic", "patient", "revision", "omitted", "duplicate"]
)
def test_identity_and_continuity(example, key):
    plan = example["current"]
    if key == "omitted":
        plan["medications"].pop(0)
    elif key == "duplicate":
        plan["medications"].append(plan["medications"][0])
    else:
        plan[key] = 3 if key == "revision" else "30473bab-ebce-47a6-9027-28c3bf49be16"
    with pytest.raises(ValidationError):
        Comparison.model_validate(example)


@pytest.mark.parametrize(
    "amount", [True, 0, 1, 0.5, ".1", "-1", "1e2", "0.00", "0", "1,5", "2 mg", None]
)
def test_exact_values(example, amount):
    example["current"]["medications"][0]["amount"] = amount
    with pytest.raises(ValidationError):
        Comparison.model_validate(example)


def test_never_guess_product_and_multi_change(example):
    meds = example["current"]["medications"]
    meds[0].update(amount="0.5", times=["12:30"], food="after")
    meds[0]["product"].update(formulation="liquid", strength="2", route="injection")
    meds[1]["product"] = None
    meds[2]["state"] = "suspended"
    report = Comparison.model_validate(example).review()
    a, b, c, _ = report["transitions"]
    assert set(a["changes"]) == {
        "dosage",
        "timing",
        "food",
        "replacement",
        "strength",
        "formulation",
        "route",
    }
    assert (
        "unsupported_instruction" in a["flags"] and "unresolved_identity" in b["flags"]
    )
    assert c["changes"] == ["suspended"] and not report["issuable"]


def test_repack_and_duplicate(example):
    a, b, *_ = example["current"]["medications"]
    a["product"]["ingredient"] = "  SYNTHETIC   beta"
    a["package"] = dict(
        product_hash=Product.model_validate(a["product"]).fingerprint,
        revision=1,
        front="a" * 64,
        back="b" * 64,
    )
    report = Comparison.model_validate(example).review()
    assert report["potential_duplicates"] == [[a["line"], b["line"]]]
    assert "professional_verification_required" in report["transitions"][0]["flags"]
    a["product"]["strength"] = "2"
    with pytest.raises(ValidationError):
        Comparison.model_validate(example)


def test_review_only_boundary(env, example):
    c, u = env
    draft = c.get(u).json()
    r = c.get("/api/evidence").json()["transitionDemo"]
    assert len(r["transitions"]) == 4 and not r["issuable"]
    assert (
        c.put(
            u, json={"version": draft["version"], "draft": example["current"]}
        ).status_code
        == 422
    )
    assert c.get(u).json() == draft
    c.post("/api/logout")
    assert c.get("/api/evidence").status_code == 401


def test_windows_recurrence_and_exercises(env, example):
    from datetime import date

    c, u = env
    before = c.get(u).json()
    current = example["current"]["medications"][0]
    current.update(
        start="2026-12-14",
        end="2026-12-21",
        weekdays=[1, 3],
        times=["07:00", "19:00"],
        food="after",
    )
    m = Comparison.model_validate(example).current.medications[0]
    assert m.events(date(2026, 12, 14)) == ["07:00", "19:00"]
    assert not m.events(date(2026, 12, 15))
    assert not m.events(date(2026, 12, 28))
    assert m.events(date(2026, 12, 21)) == m.times
    response = (
        c.post("/api/training/transitions", json=example).raise_for_status().json()
    )
    assert not response["issuable"]
    assert {"duration", "recurrence", "timing"} <= set(
        response["transitions"][0]["changes"]
    )
    assert {
        "duration",
        "recurrence",
        "timing",
        "strength",
        "food",
        "replacement",
        "discontinued",
    } <= {x["concept"] for x in response["exercises"]}
    assert all(x["status"] == "review_required" for x in response["exercises"])
    assert c.get(u).json() == before
    for changes in [
        dict(start="2027-01-01"),
        dict(weekdays=[0]),
        dict(weekdays=[1, 1]),
        dict(weekdays=[True]),
    ]:
        prior = current.copy()
        current.update(changes)
        assert c.post("/api/training/transitions", json=example).status_code == 422
        current.update(prior)
    c.post("/api/logout")
    assert c.post("/api/training/transitions", json=example).status_code == 401

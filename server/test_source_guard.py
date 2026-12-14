import pytest
from .domain import Draft, check, blocking, extract


def plan(**changes):
    fields = dict(doctor="Pack B, evening after food.", pharmacist="Stop old pack. Use new pack.",
                  clarification="Use new pack, one tablet, evening after food. Stop old pack.",
                  clarified_by="Fixture", amount=1, pack="new", food="after", time="evening",
                  script="synthetic", audio="0"*64)
    return Draft(**{**fields, **changes})


@pytest.mark.parametrize("original", [
    "Avoid new pack.", "Never take Pack B.", "Omit the new pack.",
    "Stop new pack.", "Hold new pack.", "Don't take pack B.",
    "No new pack.", "Pack B unless dizzy.", "Pack B except Friday.",
    "Take 0.1 tablets.", "Take 1,1 tablets.", "Take 1/1 tablet.",
    "1–2 tablets.", "Use 1mg.", "Use 0.5ml.", "one tablet prn.",
    "Use pack B only until 2027-02-29.", "Take ١ tablet.",
    "Pack B வேண்டாம்.", "Pack B every other day.",
    "Pack B. Morning and evening.", "Use pаck B.", "Pack B\u200bX",
])
def test_hidden_original_cannot_be_cleared_by_reconciliation(original):
    d = plan(doctor=original)
    result = check(d)
    assert result["decision"] == "hold"
    assert blocking(d, {"facts":result["sourceDiff"]})[0]


@pytest.mark.parametrize("value", [".1", "0.1", "2/1", "2,1", "2-1", "2 – 1"])
def test_no_numeric_suffix_guess(value):
    assert extract("Use new pack. "+value+" tablet evening. Stop old pack.")["fields"]["amount"] is None


def test_valid_dates_and_supported_replacement():
    r = extract("One tablet from 2027-02-28 through 2027-03-02.")
    assert r["fields"]["amount"] == 1 and r["fields"]["start"] == "2027-02-28"
    assert check(plan())["decision"] == "review"


def test_cross_line_quantity():
    d = plan(doctor="Pack B one", pharmacist="tablet evening. Stop old pack.")
    assert blocking(d)[0]


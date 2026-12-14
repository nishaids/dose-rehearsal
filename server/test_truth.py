"""A field value must point at a matching span in the source text."""

from .domain import Draft, blocking, check, extract, untraceable

TEXT = "Take one tablet of the new pack in the evening after food"


def draft(**change):
    base = dict(
        doctor=TEXT,
        pharmacist="",
        pack="new",
        amount=1,
        time="evening",
        food="after",
        clock="18:30",
        script="Synthetic script",
        audio="a" * 64,
    )
    base.update(change)
    return Draft(**base)


def test_every_field_of_a_supported_instruction_has_a_span():
    result = extract(TEXT)
    assert untraceable(result) == []
    assert {"pack", "amount", "time", "food"} <= set(result["evidence"])


def test_a_model_value_with_a_span_is_kept():
    result = extract(TEXT, {"pack": "new", "amount": 1, "time": "evening"})
    assert result["fields"]["pack"] == "new"
    assert result["fields"]["amount"] == 1
    assert not any(msg.startswith("Untraceable") for msg in result["issues"])


def test_a_model_value_without_a_span_is_refused():
    result = extract(TEXT, {"amount": 2, "pack": "new"})
    assert result["fields"]["amount"] == 1
    assert result["fields"]["pack"] == "new"
    assert "Untraceable amount. Transcribe the instruction before review." in result["issues"]


def test_a_value_inserted_without_a_span_is_untraceable():
    result = extract(TEXT)
    result["fields"]["amount"] = 3
    assert untraceable(result) == ["amount"]


def test_an_invented_amount_is_refused_by_check():
    issues = check(draft(amount=2))["issues"]
    assert "Source does not support amount" in issues
    assert "Source does not support amount" not in check(draft())["issues"]


def test_a_reconciliation_note_cannot_clear_an_unsupported_value():
    d = draft(amount=2)
    issues, _ = blocking(d, {"facts": check(d)["sourceDiff"]})
    assert "Source does not support amount" in issues


def test_a_value_the_text_never_mentions_is_untraceable():
    result = extract("Take one tablet of the new pack in the evening")
    result["fields"]["food"] = "after"
    assert "food" in untraceable(result)


def test_a_transcribed_clarification_is_still_checked():
    d = draft(
        clarification="Take one tablet of the new pack in the evening after food.",
        clarified_by="Fixture pharmacist",
    )
    result = check(d)
    assert not any(msg.startswith("Untraceable") for msg in result["issues"])
    assert isinstance(result["sourceDiff"], list)

"""The handover is part of the normal regression suite."""

import json
import pytest
from scripts import tracking as tr


def test_checkpoint_is_reproducible():
    data = tr.process()
    assert len(data["limitations"]) == 120
    assert len(data["additional_critical_risks"]) >= 29
    assert len({x["id"] for x in tr.records(data)}) == len(tr.records(data))


@pytest.mark.parametrize(
    "fault",
    [
        "missing",
        "duplicate",
        "status",
        "evidence",
        "file",
        "task",
        "cycle",
        "hazard",
        "count",
        "register",
    ],
)
def test_reject_broken_checkpoint(fault, monkeypatch, tmp_path):
    data = json.loads(tr.read(tr.STATE))
    row = data["limitations"][0]
    if fault == "duplicate":
        data["limitations"][1]["id"] = row["id"]
    elif fault == "missing":
        data["limitations"].pop()
    elif fault == "status":
        row["status"] = "ASSUMED"
    elif fault == "evidence":
        row.update(status="VERIFIED", tests=[], evidence=[])
        data.update(tr.summarize(data))
    elif fault == "file":
        row["evidence"] = ["unavailable/proof.txt"]
    elif fault == "task":
        data["current_task"]["id"] = "GONE"
    elif fault == "cycle":
        row["dependencies"] = [row["id"]]
    elif fault == "hazard":
        data["additional_critical_risks"][0]["id"] = "CRIT-999"
    elif fault == "count":
        data["verified"] += 1
    elif fault == "register":
        row["next_action"] += " drift"
    path = tmp_path / "progress.json"
    tr.write(path, json.dumps(data))
    monkeypatch.setattr(tr, "STATE", path)
    with pytest.raises(ValueError):
        tr.process()

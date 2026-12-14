"""Export only nonidentifying measured demonstration facts for the public story."""
import json
from scripts.tracking import ROOT, STATE, read
from server.engineering import report
from server.transitions import Comparison

TARGET = ROOT / "apps/workstation/src/study.json"


def facts():
    data = report()
    verified = {x["name"] for x in data["runs"] if x["outcome"] == "PASS"}
    if not {"T3-PROOF-1", "T3-AVD-2", "T3-BENCH-1"} <= verified:
        raise ValueError("Missing test evidence")
    comparison = Comparison.model_validate_json(
        (ROOT / "fixtures/synthetic/transitions.json").read_bytes()).review()
    def name(item):
        return item["product"]["name"] if item else None
    transitions = [dict(before=name(row["previous"]), after=name(row["current"]),
                        change=row["changes"][0], hold="quarantine_product" in row["flags"])
                   for row in comparison["transitions"]]
    benchmark = data["benchmark"]
    return dict(transitions=transitions,
                measured=benchmark["at"][:10],
                examples=benchmark["local"]["rows"],quoted=benchmark["local"]["quoted"],
                flagged=benchmark["local"]["abstained"], p95=benchmark["mixed"]["requestMs"]["p95"],
                comparisons=len(data["competitors"]))


if __name__=="__main__":
    TARGET.write_text(json.dumps(facts(),indent=2)+"\n",encoding="utf8")

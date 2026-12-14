"""Read-only allowlist of repository evidence for authenticated staff."""
import json
import re
from scripts.tracking import DOC, STATE, read, records, summarize


def comparisons():
    lines = read(DOC.parent / "COMPETITOR_BENCHMARK.md").splitlines()
    weights = {row.split("|")[1][0]: int(row.split("|")[2])
               for row in lines if re.match(r"^\|[A-Z] [^|]+\|\d+\|", row)}
    if sum(weights.values()) != 100 or len(weights) != 17:
        raise ValueError("Inconsistent comparison weights")
    out = {}
    for row in lines:
        if not row.startswith("|COMP-"):
            continue
        _, reference, scope, scores, points, planned, _ = row.split("|")
        ratings = {x[0]:int(x[1]) for x in scores.split()}
        expected = sum(weights[k]*v for k,v in ratings.items())
        maximum = 2 * sum(weights[k] for k in ratings)
        if points != f"{expected}/{maximum}" or any(v>2 for v in ratings.values()):
            raise ValueError("Comparison arithmetic mismatch")
        out[reference[:8]] = dict(scope=scope,points=points,planned=planned,
                                 links=re.findall(r"\[([^]]+)\]\((https://[^)]+)\)",reference))
    return out


def report():
    d=json.loads(read(STATE))
    counts=summarize(d)
    all_items=records(d)
    runs=[{k:r[k] for k in ("name","outcome","at","passed","failed","skipped","resolved_by") if k in r}
          for r in d["runs"]]
    success={r["name"] for r in runs if r["outcome"]=="PASS"}
    items=[]
    for x in all_items:
        axes=x.get("verification",{})
        items.append(dict(id=x["id"], title=x["original_limitation"], status=x["status"],
                          priority=x["priority"], risk=x["residual_risk"],
                          automated=sorted(set(axes.get("automated",[])+x["tests"]) & success),
                          journey=sorted(set(axes.get("end_to_end",[])) & success)))
    return dict(updated=d["last_updated"],items=items,totals=counts["percentages"],
                journeys=sum(bool(x["journey"]) for x in items),
                unresolved=sum(x["id"].startswith("CRIT-") and x["status"]!="VERIFIED" for x in items),
                runs=runs[::-1], blockers=[dict(id=b["id"],impact=b["impact"],owner=b["owner"])
                                         for b in d["blockers"]],
                competitors=comparisons(),
                benchmark=json.loads(read(DOC/"performance-after.json")))

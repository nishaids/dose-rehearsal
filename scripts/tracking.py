"""Canonical, offline cross-CLI checkpoint renderer and consistency test."""

import argparse
import hashlib
import json
import re
import subprocess
from collections import Counter
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / "docs/transformation"
STATE = DOC / "progress.json"
STATUSES = set(
    """NOT_STARTED IN_PROGRESS PARTIALLY_IMPLEMENTED IMPLEMENTED_UNVERIFIED VERIFIED BLOCKED
AWAITING_CLINICAL_VALIDATION AWAITING_PHYSICAL_DEVICE_TEST AWAITING_SECURITY_REVIEW
AWAITING_REGULATORY_REVIEW NOT_APPLICABLE""".split()
)
GROUPS = {
    "limitations": "LIM",
    "additional_critical_risks": "CRIT",
    "gaps": "GAP",
    "competitors": "COMP",
    "defects": "BUG",
}
SPEC = "d493073a950885a7f325fa438e009f87a3de7cb85dea3fa688f4ae0dfab6e0fc"


def require(value, reason):
    if not value:
        raise ValueError(reason)


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def read(file):
    return file.read_text(encoding="utf8")


def now():
    return datetime.now().astimezone().isoformat(timespec="seconds")


def originals():
    v4=(DOC/"CRITICAL_BUILD_DIRECTIVE_V4.md").read_bytes().replace(b"\r\n",b"\n")
    require(hashlib.sha256(v4).hexdigest()=="588b7a8c55b2ed11c48d23906aba76b72b11f37a7a50b5e8c9aa527398c1d90f","v4 directive changed")
    v3=(DOC/"MASTER_BUILD_DIRECTIVE_V3.md").read_bytes().replace(b"\r\n",b"\n")
    require(hashlib.sha256(v3).hexdigest()=="8e78df1a12db6ea7a818373c45f0505a1c9bc938532043fc63dac91d6b0f83c1","v3 directive changed")
    raw = (DOC / "MASTER_PROMPT.md").read_bytes()
    require(
        hashlib.sha256(raw.replace(b"\r\n", b"\n")).hexdigest() == SPEC,
        "Canonical prompt changed",
    )
    spec = raw.decode("utf8")
    tasks = re.findall(
        r"^\*\*(\d+)\. (.*?)\*\*\s+(.+?)(?=^\*\*\d+\.|^### |^---)", spec, re.M | re.S
    )
    require([int(n) for n, _, _ in tasks] == list(range(1, 121)), "Master numbering")
    hazards = re.findall(
        r"^- (.+)$", spec.split("## 4. ADVANCED")[1].split("For every hazard")[0], re.M
    )
    require(len(hazards) == 29, "Hazards changed")
    return {
        **{
            f"LIM-{int(n):03d}": (title, " ".join(body.split()))
            for n, title, body in tasks
        },
        **{f"CRIT-{i:03d}": (h, None) for i, h in enumerate(hazards, 1)},
    }


def records(data):
    return [x for g in GROUPS for x in data[g]]


def check_records(data):
    master = originals()
    ids = set()
    required = "id category original_limitation proposed_solution priority dependencies status implementation modified_files tests evidence residual_risk blocker next_action last_updated responsible_agent commit expected_files acceptance human_approval".split()
    for group, prefix in GROUPS.items():
        for x in data[group]:
            ident = x["id"]
            require(
                re.fullmatch(prefix + r"-[0-9]{3,}", ident) and ident not in ids,
                f"Duplicate or invalid {ident}",
            )
            ids.add(ident)
            require(all(key in x for key in required), f"Incomplete {ident}")
            if ident in master:
                title, solution = master[ident]
                require(
                    title == x["original_limitation"]
                    and (not solution or solution == x["proposed_solution"]),
                    f"Specification drift {ident}",
                )
            require(
                x["priority"] in ("P0", "P1", "P2", "P3") and x["status"] in STATUSES,
                f"Status/priority {ident}",
            )
            datetime.fromisoformat(x["last_updated"])
            for file in x["modified_files"] + x["evidence"]:
                p = (ROOT / file).resolve()
                require(
                    p.is_relative_to(ROOT) and p.is_file(),
                    f"Missing evidence {ident} {file}",
                )
            if x["status"] == "VERIFIED":
                require(
                    x["implementation"]
                    and x["tests"]
                    and x["modified_files"]
                    and x["evidence"]
                    and any(
                        ident in run["ids"]
                        and run["outcome"] == "PASS"
                        and set(x["tests"]) <= set(run["tests"])
                        for run in data["runs"]
                    ),
                    f"Missing verification {ident}",
                )
    require(
        master.keys() <= ids
        and len(data["limitations"]) == 120
        and len(data["competitors"]) == 8,
        "Missing original ID",
    )
    active = data["current_task"]
    require(
        active["id"] in ids
        and active["status"]
        == next(x["status"] for x in records(data) if x["id"] == active["id"]),
        "Unknown or stale task",
    )
    deps = {x["id"]: set(x["dependencies"]) for x in records(data)}
    require(all(refs <= ids for refs in deps.values()), "Missing dependency")
    for blocker in data["blockers"]:
        require(set(blocker["ids"]) <= ids, "Unknown blocker target")
    for run in data["runs"]:
        require(
            set(run["ids"]) <= ids and run["outcome"] in {"PASS", "FAIL", "SKIP"},
            "Invalid run",
        )
    return deps


def queue(data):
    deps = check_records(data)
    output = []
    rows = {x["id"]: x for x in records(data)}
    while deps:
        ready = [k for k, v in deps.items() if not v.intersection(deps)]
        require(ready, "Dependency cycle")
        key = min(
            ready,
            key=lambda k: (rows[k]["priority"], k != data["current_task"]["id"], k),
        )
        output.append(rows[key])
        del deps[key]
    return output


def summarize(data):
    c = Counter(x["status"] for x in data["limitations"])
    totals = {k.lower(): c[k] for k in sorted(STATUSES)}
    totals.update(
        original_limitations=120,
        awaiting_external_validation=sum(c[s] for s in c if s.startswith("AWAITING_")),
        additional_counts={
            g: dict(Counter(x["status"] for x in data[g]))
            for g in GROUPS
            if g != "limitations"
        },
        failed_tests=[
            r["name"]
            for r in data["runs"]
            if r["outcome"] == "FAIL" and not r.get("resolved_by")
        ],
    )
    gates = data["gates"]
    totals["percentages"] = {
        "implementation": round(
            (c["VERIFIED"] + c["IMPLEMENTED_UNVERIFIED"]) * 100 / 120, 2
        ),
        "engineering_verified": round(c["VERIFIED"] * 100 / 120, 2),
        **{
            g: round(100 * sum(bool(v) for v in items.values()) / len(items), 2)
            for g, items in gates.items()
        },
    }
    return totals


def cell(v):
    if isinstance(v, list):
        v = ", ".join(v)
    return (
        str(v if v is not None and v != "" else "—")
        .replace("|", "\\|")
        .replace("\n", " ")
    )


def table(rows, keys):
    return (
        "| "
        + " | ".join(k.replace("_", " ").capitalize() for k in keys)
        + " |\n|"
        + "---|" * len(keys)
        + "\n"
        + "".join(
            "| " + " | ".join(cell(row[k]) for k in keys) + " |\n" for row in rows
        )
    )


def render(data):
    from scripts.release_scope import release
    ordered = queue(data)
    details = records(data)
    task = data["current_task"]
    active = next(x for x in ordered if x["id"] == task["id"])
    meta = f"{data['last_updated']} · {data['current_agent']} · {data['git_branch']} · Git checkpoint {data['latest_commit']}"
    current = f"""## Current task

{task["id"]} · {task["status"]} · {active["original_limitation"]}

{active["proposed_solution"]}

Last action — {task["last_action"]}

Next action — {task["next_action"]}

Files — {cell(active["expected_files"])}

Dependencies — {cell(active["dependencies"])}

Verification remaining — {active["acceptance"]}
"""
    tracker = (
        "# Dose Rehearsal 4.0 Progress Tracker\n\n"
        + meta
        + "\n\n## Original 120 limitations\n\n"
    )
    categories = []
    for name in list(dict.fromkeys(x["category"] for x in data["limitations"])) + [
        "Total"
    ]:
        subset = [
            x for x in data["limitations"] if x["category"] == name or name == "Total"
        ]
        c = Counter(x["status"] for x in subset)
        partial = sum(
            c[k]
            for k in ("IN_PROGRESS", "PARTIALLY_IMPLEMENTED", "IMPLEMENTED_UNVERIFIED")
        )
        categories.append(
            dict(
                category=name,
                total=len(subset),
                verified=c["VERIFIED"],
                partial=partial,
                pending=len(subset) - c["VERIFIED"] - partial,
            )
        )
    tracker += "".join(f"- {s} — {data[s.lower()]}\n" for s in sorted(STATUSES))
    tracker += (
        f"\nAwaiting external validation — {data['awaiting_external_validation']}\n\n"
    )
    tracker += " · ".join(
        f"{k.replace('_', ' ')} {v}%" for k, v in data["percentages"].items()
    )
    tracker += (
        "\n\nImplementation counts only VERIFIED and IMPLEMENTED_UNVERIFIED. Engineering counts VERIFIED only. External percentages count signed-off gates listed in progress.json. Partial includes work underway and unverified implementations.\n\n## Progress by category\n\n"
        + table(categories, list(categories[0]))
        + "\n"
        + current
    )
    tracker += "\n## Additional work outside the 120\n\n" + "".join(
        f"- {k} — {cell(v)}\n" for k, v in data["additional_counts"].items()
    )
    register = "# Limitations register\n\nGenerated from progress.json. File lists identify supporting code or documents. Acceptance checks are pending unless recorded in TEST_RESULTS.md.\n"
    for x in details:
        register += (
            f"\n## {x['id']} · {x['original_limitation']}\n\n"
            + "\n".join(
                "- **" + k.replace("_", " ").capitalize() + "** — " + cell(v)
                for k, v in x.items()
                if k != "id"
            )
            + "\n"
        )
    risk = (
        "# Hazard and risk register\n\nAll hazards require supervised assessment. Owners below are accountable roles to appoint.\n\n"
        + table(
            data["additional_critical_risks"],
            "id original_limitation cause harm detection proposed_solution mitigation acceptance residual_risk owner status".split(),
        )
    )
    pending = [x for x in ordered if x["status"] not in {"VERIFIED", "NOT_APPLICABLE"}]
    tasks = (
        "# Next tasks\n\nThe task ID is the limitation ID. Read the dependency before starting a successor. Only fictional use is enabled.\n\n"
        + table(
            pending,
            "id original_limitation priority dependencies expected_files required_test acceptance status".split(),
        )
    )
    handover = f"""# AI Agent Handover

## Session information

Dose Rehearsal · nishaids/dose-rehearsal · {meta}

## Mission

Continue CRITICAL_BUILD_DIRECTIVE_V4.md, MASTER_BUILD_DIRECTIVE_V3.md and MASTER_PROMPT.md from LIMITATIONS_REGISTER.md. Keep the existing fictional journey available.

## Completed during this session

{data["session"]}

See IMPLEMENTATION_LOG.md for paths, TEST_RESULTS.md for measured results and BLOCKERS.md for unresolved external gates.

{current}
## Current incomplete task

{task["id"]} · {active["implementation"]}

Technical issue — {active["residual_risk"]}

Last engineering command — {task["command"]}

Result — {task["result"]}

## Exact next action

{task["next_action"]}

## Pending tasks

{cell([x["id"] for x in pending[:12]])}. Full dependency order, tests and acceptance criteria in NEXT_TASKS.md.

## Known errors and blockers

Open test failures — {cell(data["failed_tests"])}. {data["caution"]}

## Uncommitted changes

{data["working_tree"]}

## Important decisions

See ARCHITECTURE_DECISIONS.md. No real records or paid calls. The local keyword extractor is authoritative only for draft suggestions. No pilot or clinical release.

## Verification required

{active["acceptance"]} Run the tests in CURRENT_STATE.md. Update every affected record before claiming completion.

## Instructions for the next agent

Read AGENTS.md and the linked records. Inspect git status and recent commits. Reconcile HEAD with the recorded commit, which precedes the documentation checkpoint. Resume the exact next action. Preserve verified work.
"""
    state = (
        "# Current state\n\n"
        + meta
        + "\n\n"
        + read(DOC / "ENVIRONMENT.md")
        + "\n\n"
        + current
        + "\n"
        + data["caution"]
        + "\n\n"
        + data["working_tree"]
    )
    return {
        **release(details, data, table, read(DOC / "PROGRESS_AUDIT.md")),
        "PROGRESS_TRACKER.md": tracker,
        "LIMITATIONS_REGISTER.md": register,
        "CURRENT_STATE.md": state,
        "HANDOVER.md": handover,
        "NEXT_TASKS.md": tasks,
        "RISK_REGISTER.md": risk,
        "BLOCKERS.md": "# Open blockers\n\n"
        + table(
            data["blockers"], "id ids reason impact workaround resolution owner".split()
        ),
        "../LIMITATION_TRACEABILITY_MATRIX.md": "# Engineering traceability matrix\n\nSee transformation/TEST_RESULTS.md for test results. Unexecuted acceptance tests are prospective.\n\n"
        + table(
            data["limitations"],
            "id original_limitation priority proposed_solution implementation modified_files tests evidence residual_risk blocker status human_approval".split(),
        ),
    }


def write(path, content):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(content, encoding="utf8", newline="\n")
    tmp.replace(path)


def process(sync=False):
    data = json.loads(read(STATE))
    expected = summarize(data)
    if sync:
        data.update(
            expected,
            last_updated=now(),
            git_branch=git("branch", "--show-current"),
            latest_commit=git("rev-parse", "HEAD"),
        )
    require(all(data.get(k) == v for k, v in expected.items()), "Summary out of sync")
    outputs = render(data)
    if sync:
        write(STATE, json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    for f, content in outputs.items():
        path = DOC / f
        content = content.rstrip() + "\n"
        if sync:
            write(path, content)
        require(
            read(path) == content, f"Stale {f}. Run python -m scripts.tracking --sync"
        )
    return data


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--sync", action="store_true")
    data = process(parser.parse_args().sync)
    print("Consistent tracker", len(records(data)), "records", data["percentages"])

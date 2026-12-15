"""Render the critical release from the same records as the historical register."""

# Keep lower-priority dependencies in scope without changing their original priority.
DEPENDENCIES = {
    f"LIM-{n:03}"
    for n in (14, 15, 18, 28, 34, 58, 59, 76, 79, 82, 99, 104, 114, 115, 116, 117)
}


def release(rows, data, table, audit):
    def tier(r):
        if r["priority"] == "P0" or r["id"] in DEPENDENCIES:
            return "MUST COMPLETE"
        return "VERY HIGH PRIORITY" if r["priority"] == "P1" else "DEFER"

    def count(items):
        n = sum(i["status"] == "VERIFIED" for i in items)
        return f"{n}/{len(items)} verified, {len(items) - n} remaining"

    critical = [r for r in rows if tier(r) != "DEFER"]
    groups = {
        "Original": data["limitations"],
        "Additional": [r for r in rows if not r["id"].startswith("LIM-")],
        "Critical release": critical,
        "Deferred": [r for r in rows if tier(r) == "DEFER"],
    }
    for priority in ("P0", "P1"):
        groups[priority] = [r for r in rows if r["priority"] == priority]
    summary = "\n".join(f"- {k} · {count(v)}" for k, v in groups.items())
    scope = (
        """# Critical release scope

Original priority is preserved. P0 risks and dependencies for safety, accessibility,
continuity, performance evidence and external review are mandatory. All P1s remain
in scope. Deferred work stays in the register. An acceptance test name is a requirement,
not a passed result. See TEST_RESULTS.md for execution records.

"""
        + summary
        + "\n\n"
        + table(
            [
                dict(
                    r,
                    tier=tier(r),
                    required_test=r.get("required_test") or "See acceptance",
                    evidence_needed=r["human_approval"],
                )
                for r in rows
            ],
            "tier id priority original_limitation dependencies acceptance required_test evidence_needed evidence status".split(),
        )
    )
    coverage = []
    for axis in (
        "automated",
        "end_to_end",
        "physical_device",
        "independent_security",
        "clinical",
        "regulatory",
    ):
        n = sum(
            any(
                run["outcome"] == "PASS"
                and run["name"] in r.get("verification", {}).get(axis, [])
                and r["id"] in run["ids"]
                for run in data["runs"]
            )
            for r in critical
        )
        coverage.append(
            f"- {axis.replace('_', ' ')} · {n}/{len(critical)} with at least one linked pass"
        )
    current = f"""## Current release audit

{data["last_updated"]} · {data["git_branch"]} · parent {data["latest_commit"]}

{summary}

Coverage counts include partial work. They do not certify an entire requirement.

""" + "\n".join(coverage)
    ready = (
        """# Critical release readiness

**Engineering only. Do not deploy for clinical use.**

"""
        + current
        + """

## Evidence and limits

See CRITICAL_RELEASE_SCOPE.md for open IDs and dependencies, TEST_RESULTS.md for
observations, RISK_REGISTER.md for harms and BLOCKERS.md for gates. Historical
measurements in performance-after.json and ../COMPETITOR_BENCHMARK.md are
not a current release benchmark or evidence of superiority.

Professional authority, clinical and language validation, real device testing,
independent security and cryptography review, regulatory assessment, licensing
and clinical reference data remain external gates. Simulated pack codes cannot
identify real medicine. A disconnected device cannot receive an immediate withdrawal.

## Operation

Keep the existing workstation on http://127.0.0.1:8766/ with synthetic data.
See HANDOVER.md for startup and verification. Keep the previous build until the
candidate passes. Never downgrade a signed patient revision to roll back software.

"""
        + data.get("release_notes", "")
        + "\n\n## Next action\n\n"
        + data["current_task"]["next_action"]
    )
    old = audit.split("<!-- historical audit -->")[-1].strip()
    return {
        "CRITICAL_RELEASE_SCOPE.md": scope,
        "CRITICAL_RELEASE_READINESS.md": ready,
        "PROGRESS_AUDIT.md": current + "\n\n<!-- historical audit -->\n\n" + old,
    }

# AI Agent Handover

## Session information

Dose Rehearsal · nishaids/dose-rehearsal · 2026-12-14T23:44:58+05:30 · Codex · development/dose-2-safety · Git checkpoint 31c48149aa0e31a93998562c70d036f20d9a0bb9

## Mission

Continue MASTER_BUILD_DIRECTIVE_V3.md and MASTER_PROMPT.md from LIMITATIONS_REGISTER.md. Keep the existing fictional journey available.

## Completed during this session

Signed Android receipt and practice verified. v6 identity and access regressions running, merge hardening in progress.

See IMPLEMENTATION_LOG.md for paths, TEST_RESULTS.md for measured results and BLOCKERS.md for unresolved external gates.

## Current task

CRIT-004 · IN_PROGRESS · Duplicate patient records.

Unique organization patient key

Last action — Identified current merge accepts unrelated records via display label

Next action — Require source and destination identifiers, shared hospital number and independent authorization in the counter and browser test.

Files — server/app.py, apps/workstation/src/Governance.tsx, scripts/ui_fixture.py, server/test_duplicate_merge.py, apps/workstation/browser-test.mjs

Dependencies — —

Verification remaining — Refuse unmatched pairs, same-actor confirmation, stale proposals and signed sources. Verify two staff via Edge.

## Current incomplete task

CRIT-004 · The release gate reports a shared name or reused identifier before handover. A supervised merge route needs the source label exactly as shown, both identifiers of the surviving record, an explicit confirmation and a written reason. It refuses a source with any signed revision, moves cases, devices and handoffs to one patient in the same clinic and writes a patient-merged audit record.

Technical issue — No merge screen exists in the workstation, so staff must call the route through a local API console. The merge cannot re-sign existing packages; a source with any signed revision must be withdrawn and archived first.

Last engineering command — Get-Content server/test_duplicate_merge.py

Result — Current test allows unrelated source. Preserve guards and add regression.

## Exact next action

Require source and destination identifiers, shared hospital number and independent authorization in the counter and browser test.

## Pending tasks

CRIT-004, CRIT-001, CRIT-002, CRIT-003, CRIT-005, CRIT-007, CRIT-008, CRIT-009, CRIT-010, CRIT-011, CRIT-012, CRIT-013. Full dependency order, tests and acceptance criteria in NEXT_TASKS.md.

## Known errors and blockers

Open test failures — —. Keep PID 9652, live dist, local credentials and revision 4 unchanged. Never use old code against upgraded data. Do not push.

## Uncommitted changes

Server identity / session changes under test, competitor evidence under review. Android harness committed separately.

## Important decisions

See ARCHITECTURE_DECISIONS.md. No real records or paid calls. The local keyword extractor is authoritative only for draft suggestions. No pilot or clinical release.

## Verification required

Refuse unmatched pairs, same-actor confirmation, stale proposals and signed sources. Verify two staff via Edge. Run the tests in CURRENT_STATE.md. Update every affected record before claiming completion.

## Instructions for the next agent

Read AGENTS.md and the linked records. Inspect git status and recent commits. Reconcile HEAD with the recorded commit, which precedes the documentation checkpoint. Resume the exact next action. Preserve verified work.

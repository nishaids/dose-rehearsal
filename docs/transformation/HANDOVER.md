# AI Agent Handover

## Session information

Dose Rehearsal · nishaids/dose-rehearsal · 2026-12-14T23:29:32+05:30 · Codex · development/dose-2-safety · Git checkpoint dd623c129fcde68bd5fdb64dd07c656849784887

## Mission

Continue MASTER_BUILD_DIRECTIVE_V3.md and MASTER_PROMPT.md from LIMITATIONS_REGISTER.md. Keep the existing fictional journey available.

## Completed during this session

Imported 3.0 alongside the original directive. Reopened LIM-083/085 for independent review and recovery, CRIT-001–005 for missing end-to-end gates. Preserve all existing checks.

See IMPLEMENTATION_LOG.md for paths, TEST_RESULTS.md for measured results and BLOCKERS.md for unresolved external gates.

## Current task

CRIT-006 · IN_PROGRESS · False professional attestations.

Independent signed review

Last action — Reproduced 162 pytest cases and 8 staff groups. Found BUG-004 and initialized a separate DoseV3 emulator.

Next action — Create v5 professional roster migration and gate review, approval, withdrawal and release. Re-check credential expiry and actor separation within the write transaction.

Files — server/004.sql, server/professionals.py, server/app.py, server/bundle.py, server/test_roster.py, apps/workstation/src/Counter.tsx

Dependencies — —

Verification remaining — No self-verification, no expired or unauthorized issuers, bind roster snapshot, independent reviewer and explicit simulation, check cross-clinic denial and staff browser flow.

## Current incomplete task

CRIT-006 · No implementation identified for this requirement.

Technical issue — Unqualified approval if safeguards fail.

Last engineering command — python -m pytest -q server and node apps/workstation/browser-test.mjs

Result — 162 passed, 8 browser groups passed

## Exact next action

Create v5 professional roster migration and gate review, approval, withdrawal and release. Re-check credential expiry and actor separation within the write transaction.

## Pending tasks

CRIT-006, BUG-004, CRIT-001, CRIT-002, CRIT-003, CRIT-004, CRIT-005, CRIT-007, CRIT-008, CRIT-009, CRIT-010, CRIT-011. Full dependency order, tests and acceptance criteria in NEXT_TASKS.md.

## Known errors and blockers

Open test failures — —. Existing server must remain live. SQLite schema 4 at dd623c1. Legacy demo data must never be migrated in place during tests. No real professional credentials verified.

## Uncommitted changes

3.0 directive, tracker, IDs and agent instructions ready to commit. No application edits since dd623c1.

## Important decisions

See ARCHITECTURE_DECISIONS.md. No real records or paid calls. The local keyword extractor is authoritative only for draft suggestions. No pilot or clinical release.

## Verification required

No self-verification, no expired or unauthorized issuers, bind roster snapshot, independent reviewer and explicit simulation, check cross-clinic denial and staff browser flow. Run the tests in CURRENT_STATE.md. Update every affected record before claiming completion.

## Instructions for the next agent

Read AGENTS.md and the linked records. Inspect git status and recent commits. Reconcile HEAD with the recorded commit, which precedes the documentation checkpoint. Resume the exact next action. Preserve verified work.

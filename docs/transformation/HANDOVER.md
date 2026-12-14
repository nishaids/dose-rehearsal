# AI Agent Handover

## Session information

Dose Rehearsal · nishaids/dose-rehearsal · 2026-12-14T23:42:02+05:30 · Codex · development/dose-2-safety · Git checkpoint bb5a2d5425fc3eeae4180573379b9756ad3e6134

## Mission

Continue MASTER_BUILD_DIRECTIVE_V3.md and MASTER_PROMPT.md from LIMITATIONS_REGISTER.md. Keep the existing fictional journey available.

## Completed during this session

v3 fictional authorization and frozen exports verified in disposable environments. Native Android journey passed on DoseV3. Signed return capture underway.

See IMPLEMENTATION_LOG.md for paths, TEST_RESULTS.md for measured results and BLOCKERS.md for unresolved external gates.

## Current task

CRIT-004 · IN_PROGRESS · Duplicate patient records.

Unique organization patient key

Last action — Inspected unkeyed scrypt and automatic demo association

Next action — Harden identity digest storage and clinic binding. Verify merge UI and stale selection.

Files — server/patients.py, server/store.py, scripts/backup.py

Dependencies — —

Verification remaining — Old synthetic identities still match after upgrades. Lost key blocks access. No cross-tenant bind or orphan reassignment.

## Current incomplete task

CRIT-004 · The release gate reports a shared name or reused identifier before handover. A supervised merge route needs the source label exactly as shown, both identifiers of the surviving record, an explicit confirmation and a written reason. It refuses a source with any signed revision, moves cases, devices and handoffs to one patient in the same clinic and writes a patient-merged audit record.

Technical issue — No merge screen exists in the workstation, so staff must call the route through a local API console. The merge cannot re-sign existing packages; a source with any signed revision must be withdrawn and archived first.

Last engineering command — git grep patients server

Result — Database-only attacker can guess identifiers.

## Exact next action

Harden identity digest storage and clinic binding. Verify merge UI and stale selection.

## Pending tasks

CRIT-004, CRIT-001, CRIT-002, CRIT-003, CRIT-005, CRIT-007, CRIT-008, CRIT-009, CRIT-010, CRIT-011, CRIT-012, CRIT-013. Full dependency order, tests and acceptance criteria in NEXT_TASKS.md.

## Known errors and blockers

Open test failures — —. Keep PID 9652, live dist, local credentials and revision 4 unchanged. Never use old code against upgraded data. Do not push.

## Uncommitted changes

Local checkpoint plus ongoing signed return harness and comparison evidence. Check git status.

## Important decisions

See ARCHITECTURE_DECISIONS.md. No real records or paid calls. The local keyword extractor is authoritative only for draft suggestions. No pilot or clinical release.

## Verification required

Old synthetic identities still match after upgrades. Lost key blocks access. No cross-tenant bind or orphan reassignment. Run the tests in CURRENT_STATE.md. Update every affected record before claiming completion.

## Instructions for the next agent

Read AGENTS.md and the linked records. Inspect git status and recent commits. Reconcile HEAD with the recorded commit, which precedes the documentation checkpoint. Resume the exact next action. Preserve verified work.

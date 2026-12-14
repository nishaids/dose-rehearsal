# Dose Rehearsal 3.0 Progress Tracker

2026-12-14T23:44:58+05:30 · Codex · development/dose-2-safety · Git checkpoint 31c48149aa0e31a93998562c70d036f20d9a0bb9

## Original 120 limitations

- AWAITING_CLINICAL_VALIDATION — 0
- AWAITING_PHYSICAL_DEVICE_TEST — 3
- AWAITING_REGULATORY_REVIEW — 0
- AWAITING_SECURITY_REVIEW — 1
- BLOCKED — 2
- IMPLEMENTED_UNVERIFIED — 0
- IN_PROGRESS — 2
- NOT_APPLICABLE — 0
- NOT_STARTED — 28
- PARTIALLY_IMPLEMENTED — 83
- VERIFIED — 1

Awaiting external validation — 4

implementation 0.83% · engineering verified 0.83% · clinical validation 0.0% · production readiness 0.0%

Implementation counts only VERIFIED and IMPLEMENTED_UNVERIFIED. Engineering counts VERIFIED only. External percentages count signed-off gates listed in progress.json. Partial includes work underway and unverified implementations.

## Progress by category

| Category | Total | Verified | Partial | Pending |
|---|---|---|---|---|
| Clinical safety | 20 | 0 | 7 | 13 |
| AI and OCR | 18 | 1 | 15 | 2 |
| Medication identification | 10 | 0 | 8 | 2 |
| Accessibility | 12 | 0 | 10 | 2 |
| Patient comprehension | 10 | 0 | 7 | 3 |
| Offline and mobile | 12 | 0 | 8 | 4 |
| Security and privacy | 12 | 0 | 9 | 3 |
| Backend and scalability | 10 | 0 | 8 | 2 |
| UI and performance | 8 | 0 | 7 | 1 |
| Clinical and commercial readiness | 8 | 0 | 6 | 2 |
| Total | 120 | 1 | 85 | 34 |

## Current task

CRIT-004 · IN_PROGRESS · Duplicate patient records.

Unique organization patient key

Last action — Identified current merge accepts unrelated records via display label

Next action — Require source and destination identifiers, shared hospital number and independent authorization in the counter and browser test.

Files — server/app.py, apps/workstation/src/Governance.tsx, scripts/ui_fixture.py, server/test_duplicate_merge.py, apps/workstation/browser-test.mjs

Dependencies — —

Verification remaining — Refuse unmatched pairs, same-actor confirmation, stale proposals and signed sources. Verify two staff via Edge.

## Additional work outside the 120

- additional_critical_risks — {'PARTIALLY_IMPLEMENTED': 7, 'IN_PROGRESS': 1, 'VERIFIED': 1, 'NOT_STARTED': 20}
- gaps — {'VERIFIED': 1}
- competitors — {'IN_PROGRESS': 8}
- defects — {'VERIFIED': 4}

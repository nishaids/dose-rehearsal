# Executed checks

All times IST on 2026-12-14 unless a later entry says otherwise. See ENVIRONMENT.md. Passing counts below are named scenarios, tests or clips as labeled. No clinical endorsement.

## B0 · c219fa7 · pre-change baseline · 22:01:46–22:05:26

- .\scripts\test.ps1 — pytest 45 passed in 18.12 s with one Starlette AnyIO deprecation warning, staff Edge 7 groups passed, APK assembly passed. Initial JVM result was cached. Covers isolation, scoring, approved export, OCR rejection, provider doubles and backup. Local output .cache/v2before-base.log.
- From apps/android, .\gradlew.bat testDebugUnitTest --rerun-tasks --offline --console=plain — 29 tasks executed in 2m 12s. ContractTest XML reports 12 tests passed in 1.248s. No failures, errors or skips. Local .cache/v2jvm.log.
- node apps/workstation/active-test.mjs — 7 groups passed. Edge, loopback, software WebGL. Entry visible after 357 ms on 1440 and 390, 291 ms reduced, 304 ms with WebGL disabled. Each rendered scene reported 33 calls, 4,142 triangles. These are entry timings, not Core Web Vitals. Local .cache/v2before-ui.log.
- node apps/workstation/check-preview.mjs — 2 samples and 8 clips passed. Local .cache/v2before-voice.log.
- LIM-036, LIM-057, LIM-062, LIM-091, LIM-106 have baseline coverage only. No fresh hardware or independent user trial. Generated local logs are ignored. Historical evidence prior to B0 is in docs/verification.md.

## 2026-12-14T22:07:44+05:30 · Codex · T-LEDGER · GAP-001

.venv/Scripts/python.exe -m pytest -q server/test_tracking.py — 11 passed, 0 failed, no skips. 1.28 s. Includes status drift, duplicates, forged completion, stale register, missing links and dependency cycles.

## 2026-12-14T22:10:36+05:30 · Codex · T-SAFE-0 · BUG-001 CRIT-023

.venv/Scripts/python.exe -m pytest -q server — 80 passed, 1 failed, no skips. 33.32s. Missing fixture with same digest as a prompt was silently rehydrated by media_for. Fix by validating uploads before seeding and performing read-only issuance.

## 2026-12-14T22:12:52+05:30 · Codex · T-SAFE-1 · BUG-001 BUG-002 BUG-003 CRIT-013 CRIT-023 LIM-036

.venv/Scripts/python.exe -m pytest -q server — 81 passed, 0 failed, no skips. 33.70 seconds. Starlette deprecation warning. Missing and damaged files now reject approval. Unchanged revision import and supersession covered.

## 2026-12-14T22:12:52+05:30 · Codex · T-STAFF-1 · BUG-001 LIM-036

./scripts/test-web.ps1 — 7 passed, 0 failed, no skips. Edge isolated staff journey. Initial shell quoting typo prevented a launch. Correct invocation passed.

## 2026-12-14T22:13:49+05:30 · Codex · T-GRAPH · LIM-001 LIM-002 LIM-003 LIM-005 LIM-015 LIM-019 LIM-040 LIM-042 LIM-047

.venv/Scripts/python.exe -m pytest -q server/test_transitions.py — 21 passed, 0 failed, no skips. 1.32s. Review-only projection, changed identities, invalid amounts, missing lines, simulated duplicate, cross-subject mismatch and rejected v1 draft.

## 2026-12-14T22:14:28+05:30 · Codex · T-GRAPH-UI · LIM-001 LIM-019

npm.cmd run build --prefix apps/workstation and ./scripts/test-web.ps1 — 8 passed, 0 failed, no skips. Build in 5.99 s, lazy scene chunk warning. Edge showed four synthetic transitions alongside the separate v1 path.

## 2026-12-14T22:16:15+05:30 · Codex · T-DEVICE-JVM · LIM-083 LIM-081

apps/android/gradlew.bat assembleDebug testDebugUnitTest --offline --console=plain — 15 passed, 0 failed, no skips. 1m 2s. 12 contract and 3 new proof unit tests. Android Keystore itself requires a device. Local artifacts/Dose-Rehearsal-2-debug.apk.

## 2026-12-14T22:26:27+05:30 · Buffy · T-RETURNS · LIM-083 LIM-081 LIM-085

.venv/Scripts/python.exe -m pytest -q server/test_returns.py — 6 passed, 0 failed, no skips. 5.97 s. Covers enrollment, unsigned return rejection, signed practice and receipt, duplicate replay, conflicting payload, stale withdrawal receipt, revocation, wrong clinic, untrusted keys, migration from v2 to v3, failed-login limit and credential redaction.

## 2026-12-14T22:26:27+05:30 · Buffy · T-PIN · LIM-085

apps/android/gradlew.bat testDebugUnitTest assembleDebug --offline --console=plain — BUILD SUCCESSFUL in 1m 5s. JVM reports ContractTest 12, PinTest 4 and ProofTest 3, so 19 passed, 0 failed, 0 skipped. PinTest checks the enrolled PIN, 20 uniquely salted enrollments, damaged records and the PIN rules. Android Keystore and the actual PIN screens require a device.

## 2026-12-14T22:26:27+05:30 · Buffy · T-PY-FULL · regression

.venv/Scripts/python.exe -m pytest -q server — 108 passed, 1 Starlette AnyIO deprecation warning, no failures or skips. 37.53 s.

## 2026-12-14T22:26:27+05:30 · Buffy · T-DEVICE-BUILD · LIM-085

npm.cmd run build --prefix apps/workstation — built in 5.75 s, exit 0. The device handoff panel compiles into the Follow-up tab. The panel was not opened in a browser during this session.

## 2026-12-14T22:32:39+05:30 · Buffy · T-RECONCILE · BUG-003 CRIT-009

.venv/Scripts/python.exe -m pytest -q server/test_reconcile.py — 3 passed, 0 failed, no skips. 3.71 s. Covers the field-by-field source diff with quote, review rejected without a note, rejected with a short note, approval blocked before review, signed note and audit record, one reconciliation per issued plan, the no-diff path, and the refusal to clear a negative source with a note. Full suite after the change — 111 passed in 38.68 s. npm.cmd run build --prefix apps/workstation — built in 6.03 s, exit 0. The reconciliation panel was not opened in a browser.

## 2026-12-14T22:35:13+05:30 · Buffy · T-SECURITY · LIM-091

.venv/Scripts/python.exe -m pytest -q server/test_security.py — 12 passed, 0 failed, no skips. 5.65 s. The first run failed one check: /openapi.json answered 200 without a session. The route is now disabled and the check passes. Full suite after the change — 123 passed in 42.92 s. These are self-authored checks and are not an independent penetration test.

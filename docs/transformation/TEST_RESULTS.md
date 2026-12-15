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
## 2026-12-15T00:20:00+05:30 · Buffy · T-PATIENT · CRIT-001

.venv/Scripts/python.exe -m pytest -q server/test_patient.py — 9 passed, 0 failed, no skips. 14.13 s. Covers the patient view label and second-identifier kind, missing confirmation, wrong name, wrong second identifier and empty identifiers (422), a successful release with frozen handoff, idempotent repeat, audit events, a different patient context and a stale draft version (409), release before an issued plan and after a withdrawal (422), role and cross-clinic refusal, duplicate name and reused second identifier, release refused while a similar record exists, the patient-binding check on a package, a forged manifest for another patient rejected by the signed-return route (409), a frozen handoff that goes stale after revision 2, a device bound to the patient, two concurrent releases producing one handoff, and a privacy listing with no raw name or identifier.

## 2026-12-15T00:20:00+05:30 · Buffy · T-FULL-PATIENT · CRIT-001 LIM-081 regression

.venv/Scripts/python.exe -m pytest -q server — 132 passed, 1 Starlette AnyIO deprecation warning, 0 failed, no skips. 80.27 s. The schema v4 migration, the patient-bound manifest and the device patient column do not break the existing acceptance, returns, reconciliation, transitions, safety and security suites.

## 2026-12-15T00:20:00+05:30 · Buffy · T-DEVICE-JVM-2 · CRIT-001 LIM-083

apps/android/gradlew.bat testDebugUnitTest --offline --rerun-tasks --console=plain — BUILD SUCCESSFUL in 1m 3s, 29 actionable tasks executed, exit 0. The JVM contract suite re-ran against the regenerated artifacts/engineering-fixture.dose and the manifest schema that now requires the patient field. Physical Keystore and PIN lockout persistence were not run: the SDK has no AVD and adb reported no attached device.

## 2026-12-15T00:20:00+05:30 · Buffy · T-UI-CRIT-001 · CRIT-001

Local Chromium against a disposable clinic on 127.0.0.1:8799 with DOSE_DATA in the system temp folder and DOSE_ENGINEERING=1. Signed in as the seeded pharmacist. The Plan tab showed the release gate with “Meena R.” and “hospital number”. A wrong full name with the correct number was refused with “Both patient identifiers must match before release” and the panel also showed the similar-record warning. Correct identifiers and the confirmation checkbox produced “Released and frozen at revision 1”; the handoff line then read “This snapshot still matches the latest signed revision.” The Plan draft panel saved a changed source note and cleared the stale clarification. The Voice tab showed the source-diff alert for the time field with the original quote and the required reconciliation note. The Follow-up tab showed the device handoff for revision 1 with “No receipt” and the in-person instruction. Stale-context, concurrency and false-claim paths were exercised by the automated suite, not by the browser. No screenshot was saved.

## 2026-12-15T00:20:00+05:30 · Buffy · classification correction

LIM-081 moved from VERIFIED to PARTIALLY_IMPLEMENTED: signed manual transfer proves a receipt but cannot withdraw guidance from an unreachable phone, so the hazard is not fully resolved. LIM-091 moved from VERIFIED to AWAITING_SECURITY_REVIEW: the 12 automated HTTP checks pass, but no independent penetration test has been done. Engineering completion dropped from 4.17% to 2.5% because the tracker now separates implementation, automated verification and outstanding external review.
## 2026-12-15T00:45:00+05:30 · Buffy · T-ALIGN · CRIT-002

.venv/Scripts/python.exe -m pytest -q server/test_alignment.py — 5 passed, 0 failed, no skips. 7.78 s. Covers a superseded session stored with its flag and excluded from current-patient counts, a revision whose signed manifest names another case (422), the pointer states current, superseded and missing, a receipt that goes stale after the next issue and clears on the new receipt, the alignment route reporting the latest receipt per phone, and old bundles remaining downloadable for audit with the path revision equal to the manifest revision.

## 2026-12-15T00:45:00+05:30 · Buffy · T-FULL-ALIGN · CRIT-002 CRIT-001 regression

.venv/Scripts/python.exe -m pytest -q server — 137 passed, 1 Starlette AnyIO deprecation warning, 0 failed, no skips. 84.17 s. npm.cmd run build --prefix apps/workstation — built in 5.97 s, exit 0, chunk-size warning only. The device handoff panel now shows a stale-receipt alert; the updated panel was not reopened in the browser after this change.
## 2026-12-15T01:05:00+05:30 · Buffy · T-FORMULATION · CRIT-003

.venv/Scripts/python.exe -m pytest -q server/test_formulation.py — 12 passed, 0 failed, no skips. 2.50 s. Covers an exact product match, a wrong strength, formulation, unit or route for the correct ingredient (each quarantined with the expected reason), a look-alike name with another ingredient, an empty attribute (uncertain, never a match), an empty product, the v2 comparison flagging quarantine_product, wrong_formulation and inconsistent_product_identifier on the changed line, and no quarantine flag on an unmodified comparison.

## 2026-12-15T01:05:00+05:30 · Buffy · T-FULL-FORMULATION · CRIT-003 regression

.venv/Scripts/python.exe -m pytest -q server — 149 passed, 1 Starlette AnyIO deprecation warning, 0 failed, no skips. 83.34 s. npm.cmd run build --prefix apps/workstation — built in 5.99 s, exit 0, chunk-size warning only. The new quarantine text in the comparison panel compiles; the panel was not reopened in the browser.
## 2026-12-15T01:25:00+05:30 · Buffy · T-MERGE · CRIT-004

.venv/Scripts/python.exe -m pytest -q server/test_duplicate_merge.py — 8 passed, 0 failed, no skips. 9.40 s. Covers duplicate detection before handover, a merge that moves one case and audits the source label, counts and reason, and guard cases: missing confirmation, a short reason, a wrong source label, a wrong surviving identifier, a surviving name mismatch, a source with a signed revision, a cross-clinic target, the presenter role and the other clinic's staff.

## 2026-12-15T01:25:00+05:30 · Buffy · T-FULL-MERGE · CRIT-004 regression

.venv/Scripts/python.exe -m pytest -q server — 157 passed, 1 Starlette AnyIO deprecation warning, 0 failed, no skips. 92.19 s.
## 2026-12-15T01:45:00+05:30 · Buffy · T-SESSIONS · CRIT-005

.venv/Scripts/python.exe -m pytest -q server/test_session_security.py — 5 passed, 0 failed, no skips. 5.20 s. Covers a copied session cookie that keeps working until revocation, a revocation that needs a reason and confirmation, both copies dropping to 401, a stale edit from the copied session refused with 409, the presenter role refused on every staff route, cross-clinic revocation refused, and a security-event list that exposes only event, actor and time.

## 2026-12-15T01:45:00+05:30 · Buffy · T-FULL-SESSIONS · CRIT-005 regression

.venv/Scripts/python.exe -m pytest -q server — 162 passed, 1 Starlette AnyIO deprecation warning, 0 failed, no skips. 95.72 s.

## 2026-12-14T23:29:32+05:30 · Codex · B3-PY · CRIT-001 CRIT-002 CRIT-003 CRIT-004 CRIT-005 LIM-083 LIM-085

.venv/Scripts/python.exe -m pytest -q server — 162 passed, 0 failed, no skips. dd623c1 baseline. 110.12 s with one Starlette deprecation warning. Isolated test data. .cache/base3.log

## 2026-12-14T23:29:32+05:30 · Codex · B3-STAFF · LIM-001 LIM-036

node apps/workstation/browser-test.mjs — 8 passed, 0 failed, no skips. Edge against current static workstation, staff API intercepted to an isolated clinic. .cache/base3staff.log. No full release check.

## 2026-12-14T23:33:39+05:30 · Codex · T3-JVM · LIM-083 LIM-085 CRIT-006

scripts.walking then gradlew.bat assembleDebug testDebugUnitTest --offline — 19 passed, 0 failed, no skips. 34 seconds. Signed synthetic release with authorization digest, 12 contract, four PIN, three proof checks. APK in artifacts/Dose-Rehearsal-3-debug.apk.

## 2026-12-14T23:33:39+05:30 · Codex · T3-BOOT-0 · LIM-071 LIM-085

python -m scripts.emulator_journey — 0 passed, 1 failed, no skips. New DoseV3 at emulator-5582 booted in 166114ms. Initial attempt stopped at Android System UI not responding before enrollment. Retrying after Wait.

## 2026-12-14T23:36:04+05:30 · Codex · T3-AUTH-0 · CRIT-006 BUG-004

python -m pytest -q server — 171 passed, 1 failed, no skips. 150.83 s. Roster test found a double-encoded review object in the approval audit entry. Fixed storage for new entries and will re-run.

## 2026-12-14T23:36:04+05:30 · Codex · T3-BOOT-1 · LIM-085

DoseV3 test after Android Wait — 0 passed, 1 failed, no skips. Detected only one PIN field before enrollment layout settled. Updated scripts/emulator_journey.py to inspect both editable controls.

## 2026-12-14T23:37:39+05:30 · Codex · T3-STAFF-0 · CRIT-006 BUG-004 CRIT-005

DOSE_ISOLATED_BUILD=1 node apps/workstation/browser-test.mjs — 5 passed, 1 failed, no skips. 5 groups passed before a selector timeout on the session account select. Switched to its accessible combobox role. Added signed receipt test and registry suspension.

## 2026-12-14T23:42:02+05:30 · Codex · T3-AUTH-1 · CRIT-001 CRIT-002 CRIT-003 CRIT-004 CRIT-005 CRIT-006 LIM-083 BUG-004

.venv/Scripts/python.exe -m pytest -q server — 172 passed, 0 failed, no skips. 154.11 s. One Starlette/AnyIO deprecation warning. Corrected nested serialization of signed authorization metadata.

## 2026-12-14T23:42:02+05:30 · Codex · T3-STAFF-1 · CRIT-001 CRIT-002 CRIT-003 CRIT-005 CRIT-006 LIM-083 LIM-081 BUG-004

DOSE_ISOLATED_BUILD=1 node apps/workstation/browser-test.mjs — 12 passed, 0 failed, no skips. Edge on port 8766 with isolated static build and disposable clinic. Exact combobox, enforced release, suspension, revocation, enrollment and stale withdrawal alert. Build 6.98 s, entry 82.50 kB gzip, deferred scene 132.88 kB gzip.

## 2026-12-14T23:42:02+05:30 · Codex · T3-AVD-2 · LIM-071 LIM-072 LIM-085

DOSE_TEST_AVD=DoseV3 python -m scripts.emulator_journey — 1 passed, 0 failed, no skips. Serial emulator-5582, revision 1 engineering fixture. PIN enrollment, Android document import, wrong selection, corrected retry, airplane mode and cold restart, muted replay control. Local artifacts/v3-android-first-attempt.png and artifacts/v3-android-offline-guide.png. No physical or audible claim.

## 2026-12-14T23:44:58+05:30 · Codex · T3-PROOF-1 · CRIT-002 LIM-081 LIM-085 CRIT-018

DOSE_TEST_AVD=DoseV3 python -m scripts.avd_proof — 1 passed, 0 failed, no skips. Persistent unlock and real Android Keystore. Exported receipt and practice via Android picker. Checked against actual signed fixture in fresh TestClient database. Unpaired rejected, paired accepted, extra_old_pack then match, duplicate suppressed and revoked blocked. No real device, withdrawal or hardware attestation.

## 2026-12-14T23:47:29+05:30 · Codex · T3-KEY-1 · CRIT-001 CRIT-005 CRIT-025 LIM-088 LIM-092

.venv/Scripts/python.exe -m pytest -q server — 180 passed, 0 failed, no skips. 157.57 seconds. One Starlette deprecation. Includes encrypted restore, lost and swapped key checks, v2 preservation, v5 upgrade, seal display and revoked actor race. Pre-merge build.

## 2026-12-14T23:47:29+05:30 · Codex · T3-STAFF-2 · CRIT-001 CRIT-002 CRIT-003 CRIT-004 CRIT-005 CRIT-006

DOSE_ISOLATED_BUILD=1 node apps/workstation/browser-test.mjs — 13 passed, 0 failed, no skips. 6.47 s build. UI now checks both names and shared hospital number with two separately logged-in staff. Mobile suspension verified. Quarantine remains a transition example only.

## 2026-12-14T23:49:58+05:30 · Codex · T3-MERGE-1 · CRIT-001 CRIT-002 CRIT-004 CRIT-005 LIM-088 LIM-092 CRIT-025

.venv/Scripts/python.exe -m pytest -q server — 184 passed, 0 failed, no skips. 159.26 s, one deprecation warning. Includes unrelated source, expiry, staff generation and case mutation. Does not include later source guard tests.

## 2026-12-14T23:51:25+05:30 · Codex · T3-GUARDS-1 · CRIT-007 CRIT-010 CRIT-012 LIM-038

python -m pytest -q server/test_source_guard.py — 31 passed, 0 failed, no skips. 0.36 s. Challenged hidden negative, unmapped, cross-author, invalid date, lossy quantity, format and incorrect unit handling.

## 2026-12-14T23:51:25+05:30 · Codex · T3-BENCH-1 · LIM-099 LIM-096 LIM-021 CRIT-008

python -m scripts.benchmarks after — 1 passed, 0 failed, no skips. 60 held-out synthetic examples, 320 quoted fields and 160 missing. Serial evidence p95 25.952 to 11.53 ms. Two staff mixed p95 85.776 ms including receipt and signed practice imports and local fallback. No hosted evaluation.

## 2026-12-14T23:56:31+05:30 · Codex · T3-PRODUCT-1 · CRIT-003 CRIT-007 CRIT-010 CRIT-012 LIM-038 LIM-042 CRIT-019

python -m pytest -q -x server — 221 passed, 0 failed, no skips. 170.15 s. Warning on AnyIO alias. Synthetic product catalogue includes wrong strength and wrong formulation. A quarantine invalidates review and active package export. Withdrawal remains possible.

## 2026-12-14T23:56:31+05:30 · Codex · T3-REPORT-1 · GAP-001 LIM-096 COMP-001 COMP-002 COMP-003 COMP-004 COMP-005 COMP-006 COMP-007 COMP-008

python -m pytest -q -x server/test_engineering.py — 3 passed, 0 failed, no skips. 2.52 s. Role access, report provenance, comparison arithmetic, fixture cache refresh.

## 2026-12-14T23:56:31+05:30 · Codex · T3-STAFF-3 · CRIT-003 CRIT-004 CRIT-006

DOSE_ISOLATED_BUILD=1 node apps/workstation/browser-test.mjs — 14 passed, 0 failed, no skips. Quarantine SIM-B-2 then compare SIM-B before voice review. Existing 13 groups passed.

## 2026-12-14T23:56:31+05:30 · Codex · T3-STAFF-4 · CRIT-003 CRIT-004 CRIT-006 CRIT-001 GAP-001

DOSE_ISOLATED_BUILD=1 node apps/workstation/browser-test.mjs — 15 passed, 0 failed, no skips. 6.56 s build, entry 84.46 kB gzip. Deferred scene 514.99 kB raw triggers warning. Added register search, totals and 8 matched-test evidence links. Re-ran earlier 14 groups.

## 2026-12-15T00:02:54+05:30 · Codex · T3-SIGNER-1 · LIM-086 LIM-092 CRIT-025

python -m pytest -q server/test_identity.py server/test_returns.py server/test_engineering.py server/test_product.py — 25 passed, 0 failed, no skips. 34.88 s. Key replacement and encrypted restore included.

## 2026-12-15T00:02:54+05:30 · Codex · T3-V7-1 · LIM-086 LIM-092 LIM-104 CRIT-025 CRIT-003 CRIT-005

python -m pytest -q server — 228 passed, 0 failed, no skips. 186.36 s. One Starlette deprecation. Included interrupted provider jobs on restore, wrong password, signature validation, no silent issuer regeneration and migration rollback on invalid archive.

## 2026-12-15T00:02:54+05:30 · Codex · T3-ACTIVE-1 · LIM-057 LIM-062 LIM-106 LIM-107 LIM-110

DOSE_ISOLATED_BUILD=1 node apps/workstation/active-test.mjs — 7 passed, 0 failed, no skips. Before seven chapters, isolated frontend served via interception on 8766. Verified all eight revision 4 preview hashes, desktop and mobile WebGL, reduced motion, no WebGL, error types and keyboard. CTA visible 371/305/357/367 ms respectively. 33 draws, 4142 triangles, nine textures and 33 geometries.

## 2026-12-15T00:20:50+05:30 · Buffy · T3-V8-1 · CRIT-021 CRIT-001 LIM-083 LIM-085 LIM-091

python -m pytest -q server — 232 passed, 0 failed, no skips. 176.63 s. One Starlette deprecation. Includes server/test_intervention.py, four tests, and the earlier 228. The suite collection is the authority; the earlier report of 228 did not include the follow-up tests.

## 2026-12-15T00:20:50+05:30 · Buffy · T3-FOLLOWUP-1 · CRIT-021

python -m pytest -q server/test_intervention.py — 4 passed, 0 failed, no skips. Unenrolled return refused (404), unsigned return never enters the signed queue, needsAttention counts then clears, duplicate and premature closure refused (409, 422), old revision cannot be rehearsed again, other staff 404 and presenter 403, case version unchanged.

## 2026-12-15T00:20:50+05:30 · Buffy · T3-WEB-2 · CRIT-021 CRIT-001 CRIT-005 CRIT-007 CRIT-020

DOSE_ISOLATED_BUILD=1 node apps/workstation/browser-test.mjs — 16 passed, 0 failed, no skips, exit 0. Isolated Vite build 6.19 s, exit 0. Includes "Verified practice import, staff escalation and independent local review history" and "Signed test-device enrollment and stale withdrawal receipt escalation". Local artifact artifacts/counter-follow-up.png. No physical device was used.

## 2026-12-15T00:20:50+05:30 · Buffy · Android JVM baseline

gradlew.bat testDebugUnitTest --offline — BUILD SUCCESSFUL, 29 tasks up to date, 3 s. Up-to-date tasks only; no test was re-executed in this run.

## 2026-12-15T00:32:00+05:30 · Buffy · T3-CLOCK-1 · CRIT-014 CRIT-027

gradlew.bat testDebugUnitTest --offline — BUILD SUCCESSFUL, 27 tests, 0 failed, 0 skipped. ClockTest 8, ContractTest 12, PinTest 4, ProofTest 3. 24 s. The first run failed two assertions in ClockTest because the test built an acceptance window outside the 15-minute tolerance; the test was corrected, not the guard. No emulator or physical device used.

## 2026-12-15T02:15:00+05:30 · Buffy · T3-CLOCK-2 · CRIT-014 CRIT-027

DOSE_TEST_AVD=DoseV3 python -m scripts.clock_journey and scripts.clock_restart — 8 checks passed, 0 failed. Isolated DoseV3 emulator, fictional revision 1. Backward move held with the message on screen and the alarm cancelled; corrected time re-armed one alarm; forward jump held; process death kept the hold; reboot kept the hold with no alarm; corrected time alone did not clear a post-reboot hold; staff confirmation restored one alarm; a zone change suspended the reminder without a clock fault and the zone restore re-armed it. Screenshots artifacts/v3-clock-backward.png and artifacts/v3-clock-forward.png. The emulator clock and time zone were restored afterwards. No physical device.

## 2026-12-15T02:15:00+05:30 · Buffy · T3-CLOCK-1 · CRIT-014 CRIT-027

gradlew.bat testDebugUnitTest — BUILD SUCCESSFUL, 30 tests, 0 failed. ClockTest 11, ContractTest 12, PinTest 4, ProofTest 3. Includes HELD, restart after a jump, and the unreadable-date hold.

## 2026-12-15T02:15:00+05:30 · Buffy · T3-TRUTH-1 · CRIT-008

python -m pytest -q server/test_truth.py — 8 passed, 0 failed. A model value with a span is kept; a value without a span is refused with an untraceable issue; a reconciliation note cannot clear an unsupported value.

## 2026-12-15T02:15:00+05:30 · Buffy · T3-V9-1 · all records

python -m pytest -q server — 240 passed, 0 failed, no skips. 184.23 s. One Starlette deprecation. Grown from 232 by server/test_truth.py.

## 2026-12-15T02:40:00+05:30 · Buffy · T3-COMP-1 · CRIT-011 CRIT-009

python -m pytest -q server/test_completeness.py — 4 passed, 0 failed. Fixture resolves every required field; a plan without a time resolves 3 of 6 (confidence 0.5) yet the required list blocks approval with "Unresolved time"; restore drops the clarification, clears the review, writes "source restored" to the audit trail, refuses a stale version (409), a second restore (422) and the presenter role (403).

## 2026-12-15T02:40:00+05:30 · Buffy · T3-V10-1

python -m pytest -q server — 244 passed, 0 failed, 178.52 s. One Starlette deprecation. Grown from 240 by server/test_completeness.py. npm run build --prefix apps/workstation — exit 0, 6.23 s.

## 2026-12-15T06:51:03+05:30 · Codex · Local launch

T3-LOCAL-PUBLIC passed seven Edge groups against the running build. T3-LOCAL-STAFF passed sixteen Edge groups against disposable staff data. HTTP checks verified the live index matches dist, ten listening controls render, all eight saved clip hashes match and the revision 4 download matches its recorded hash. The focused Voice completeness and source restore browser assertions remain pending.

## V4-CLOCK · 2026-12-15T07:21:55+05:30

CRIT-014, CRIT-027, LIM-079

Offline Gradle assembleDebug and testDebugUnitTest passed 30 JVM tests. On DoseV3 the first preflight rejected a 56-second baseline offset before mutation. The device-relative run passed backward change, process death, guide display during hold, same-boot correction, visible hold, authenticated recovery, forward jump, reboot and post-reboot correction. Both staff recoveries restored one alarm. Direct timezone property mutation failed to update Android's cached zone. Original epoch, timezone and automatic settings were restored. A separate run using cmd alarm set-timezone passed 5 checks including zero alarms abroad, one on return and no duplicate after repeated broadcasts.

Remaining risk · Separate clock and timezone runs. No physical-device, vendor power-management or delivery guarantee. The clock is device-relative, not independently trusted.

## V4-SOURCE · 2026-12-15T07:24:56+05:30

CRIT-008, CRIT-011, LIM-021, LIM-026, LIM-027, LIM-030, LIM-031

25 targeted prediction, source and completeness tests passed. Three document tests passed including real PNG and two-line PDF OCR, altered preview, stale version, wrong patient and role rejection. The isolated Vite build passed. Edge passed 18 groups including restoration, file upload, new review, signing, media verification and corrective rehearsal after fixing file transfer and select locators in the test harness.

Remaining risk · Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.

## V4-PACK · 2026-12-15T07:28:15+05:30

CRIT-019, LIM-039, LIM-040, LIM-042, LIM-047, LIM-018

The first source checkpoint backend run passed 259 tests and failed the stale HANDOVER check after the renderer changed during execution. All 11 tracker tests passed separately. Paired capture through a second signed bundle, damaged back view, withdrawal and blocked replay passed. Vite built successfully and 19 isolated Edge groups passed including two synthetic views and ten signed media digests.

Remaining risk · No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.

## V4-TRANSITIONS-AND-INTEGRITY · 2026-12-15T08:36:36+05:30

LIM-001, LIM-019, CRIT-013, CRIT-023

The isolated Vite build and 20 Edge groups passed. The interrupted full backend run reported 261 passes and two failures in fixtures that used unsigned revisions to exercise downstream identity checks. The fixtures now contain signed synthetic mismatches. The targeted follow-up also identified an import-order-dependent enum order in the transition schema. The shared order now matches the Draft model. The combined focused suite passed all 38 cases after both fixes.

Remaining risk · Multi-medication comparison and exercises remain read-only staff tools. Android issuance still supports one active medication. Independent clinical and cryptographic reviews and physical-device testing remain pending.

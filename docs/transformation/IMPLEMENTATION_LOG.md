# Implementation log

## 2026-12-14 22:01–22:07 IST · Codex · GAP-001

Created development/dose-2-safety from 0b04dcf. Preserved the 19 existing web changes at c219fa7. Inventoried 128 tracked files with byte counts and hashes locally in .cache/survey.json. Inspected API gates, Android import, frontend, scripts, tests, providers, schemas and historical evidence. Ran B0 commands in TEST_RESULTS.md. No external provider calls or live clinic mutations requested. Copied both original directives and initialized three instruction files, scripts/tracking.py and generated records. Identified stale schedule binding, permissive amount coercion and replacement of earlier source evidence (BUG-001 through BUG-003). Next verify tracker and fix issuance gates.

## 2026-12-14T22:07:44+05:30 · Codex · GAP-001 verified. Added and ran server/test_tracking.py via pytest. T-LEDGER passed. Next BUG-001 stale guide and content integrity.

## 2026-12-14T22:08:09+05:30 · Codex · BUG-001–003, CRIT-013, CRIT-023, LIM-036. Inspect release and source gates. Plan schedule, corruption, conflicting facts, coercion and quality-only provider regression tests in server/test_safety.py. Existing release and APK unchanged.

## 2026-12-14T22:10:36+05:30 · Codex · BUG-001–003 and CRIT-023. Updated server/app.py, bundle.py, domain.py, voice.py, Counter.tsx and test_safety.py. npm.cmd run build --prefix apps/workstation passed, T-SAFE-0 found one failure.

## 2026-12-14T22:11:11+05:30 · Codex · LIM-005, LIM-001–003, LIM-015, LIM-019, LIM-040/042/047 and LIM-081/083/085. Reviewed domain and transfer boundaries. Next validate non-issuable transition graph, then device proofs and acknowledgment. Verify against shared fictional fixtures.

## 2026-12-14T22:12:52+05:30 · Codex · BUG-001–003, CRIT-013/023, LIM-036. Rechecked imported digests before seeding, read-only issue checks. T-SAFE-1 and T-STAFF-1 passed. LIM-005 draft and synthetic graph tests prepared, not yet executed.

## 2026-12-14T22:13:49+05:30 · Codex · LIM-005 and transition group. Added v2 projection, synthetic fixture, JSON schema, tests and staff Evidence view. T-GRAPH passed. Next run Edge and introduce signed offline results.

## 2026-12-14T22:14:28+05:30 · Codex · LIM-001/019. Staff graph check passed, T-GRAPH-UI. LIM-083 added DeviceProof.kt and ProofTest.kt pending compilation.

## 2026-12-14T22:16:15+05:30 · Codex · LIM-081/083/085. T-DEVICE-JVM passed. Added FastAPI return verification and migration server/002.sql plus test collection isolation, pending tests. Enrolled-device assertions require in-person inspection and physical verification.

## 2026-12-14T22:26:27+05:30 · Buffy · LIM-083 LIM-081 LIM-085

- LIM-083 and LIM-081 — Confirmed the uncommitted server/returns.py envelope check, server/002.sql v3 migration, staff-only routes and the Follow-up device panel. Ran the FastAPI returns suite: enrollment, revocation, replay, stale withdrawal, wrong clinic and migration passed. Both records are now VERIFIED with independent security review recorded as outstanding.
- LIM-085 — Removed the compiled demo PIN. Added DevicePin.kt with salted PBKDF2-HMAC-SHA256, PIN rules, constant-time compare and enrollment/change screens. Deleted the unlock digest from provisioning and added unlock_staff to the emulator journey scripts.
- Files — server/returns.py, server/002.sql, server/conftest.py, server/test_returns.py, server/app.py, server/store.py, server/operations.py, apps/android/app/src/main/java/org/techphantoms/dose/{DeviceProof,DevicePin,MainActivity}.kt, apps/android/app/src/test/java/org/techphantoms/dose/{ProofTest,PinTest}.kt, apps/workstation/src/{DeviceReturns,Counter}.tsx, scripts/{provision,emulator_journey,device_check,return_check,sarah_device}.py, README.md
- Not verified — Emulator journeys, Android Keystore behaviour on hardware, and the device panel in a browser.
- Next — BUG-003 source-fact reconciliation.

## 2026-12-14T22:32:39+05:30 · Buffy · BUG-003 CRIT-009

- server/domain.py — Added source_diff and blocking. A clarification now yields a per-field diff with the original quote, and the reconcile issues are the only ones a signed note can clear.
- server/app.py — Review accepts a reconciliation note, requires 20 characters when the diff is non-empty, writes the facts and note into the review record and the audit trail, and folds the note into the review seal.
- server/bundle.py — Issuance uses the recorded reconciliation and the note-bound seal. An unsupported or negative source still blocks approval.
- apps/workstation/src/Counter.tsx — The review tab lists each changed source fact with its quote and requires a reconciliation note.
- Not verified — The new panel was not opened in a browser.
- Next — CRIT-001, two identifiers before release.

## 2026-12-14T22:35:13+05:30 · Buffy · LIM-091

- server/test_security.py — Added adversarial HTTP tests for the local action header, the same-origin rule, the host allow-list, forged and expired sessions, the role split, cookie flags, the body limit, path and injection probes, error redaction and closed schema routes.
- server/app.py — Found /openapi.json answering 200 without a session and disabled openapi_url with docs_url and redoc_url.
- Not verified — No independent penetration test, dependency audit or shared-server hardening. Recorded under BLK-005.
- Next — CRIT-001, two identifiers before release.
## 2026-12-15T00:20:00+05:30 · Buffy · CRIT-001

- server/003.sql — Schema v4 adds patients with a label, a second-identifier kind, one per-patient salt and salted scrypt hashes of the full name and the second identifier. It adds cases.patient_id, devices.patient_id and a handoffs table with one frozen row per case revision.
- server/patients.py — Label, identify, duplicate, bind and package checks. Both identifiers must match with constant-time compare. A shared name or a reused identifier is reported as a duplicate without revealing the raw value.
- server/store.py — Migrates v2 and v3 databases to v4 without rewriting revisions, backfills the fictional demo identity once per clinic and binds the seeded cases.
- server/bundle.py — The signed manifest now carries the patient UUID, and issuance refuses a case without a patient.
- server/returns.py — Signed returns and device pairing reject a package for another patient, and each paired device stores its patient.
- server/app.py — Adds the patient listing, the duplicate check, the case patient view and the release route. Release needs the current version, the selected patient, both identifiers, an explicit confirmation and the latest active signed revision. It freezes one handoff row, is idempotent and audits every authorisation.
- apps/workstation/src/PatientRelease.tsx — Plan-tab release gate with the label, the second-identifier kind, duplicate warning, confirmation checkbox and frozen-handoff state.
- apps/workstation/src/Counter.tsx — Shows the patient label in the queue and heading and mounts the gate.
- Incomplete — One case per clinic, so a real shared queue is not simulated. The gate relies on staff reading the label. No independent clinical, usability or security review.
- Blocked — Android Keystore, PIN lockout across restarts and emulator journeys: no AVD is installed and adb lists no device (BLK-001).
- Next — CRIT-002, reject a wrong revision pointer against the latest signed receipt.
## 2026-12-15T00:45:00+05:30 · Buffy · CRIT-002

- server/bundle.py — Added pointer(), which reports the latest signed revision and whether a requested revision is current, superseded or missing.
- server/app.py — Stored sessions must name a revision of the same case, must carry the case patient and record whether the revision was superseded. Added /api/cases/{cid}/alignment, which keeps the latest receipt per phone and marks it stale when a newer revision exists.
- server/operations.py — Superseded sessions are listed but excluded from patient, caregiver, attempt and device-verified counts, and the impact export reports them separately.
- server/returns.py — The device view reports receiptRevision and staleReceipt.
- apps/workstation/src/DeviceReturns.tsx — Warns when the phone last confirmed an older revision.
- Not verified — The updated Follow-up panel was not reopened in the browser after this change. The phone still decides whether to replace an installed plan; no remote enforcement exists.
- Next — CRIT-003, look-alike product attributes.
## 2026-12-15T01:05:00+05:30 · Buffy · CRIT-003

- server/domain.py — Added identity_check over identifier, name, ingredient, brand, formulation, strength, unit and route. A missing attribute is uncertain, and a differing formulation, strength, unit or route with the same ingredient is a mismatch. Both states quarantine the product.
- server/transitions.py — The v2 comparison runs identity_check on each continued or replaced line, adds quarantine_product and wrong_formulation flags and exposes the comparison on the transition.
- apps/workstation/src/Counter.tsx — The comparison shows the quarantine reason.
- Not verified — No product registry, label reader or v2 issuance exists, so quarantine is a review flag. The panel was not reopened in the browser.
- Next — CRIT-004, supervised duplicate-patient merge.
## 2026-12-15T01:25:00+05:30 · Buffy · CRIT-004

- server/app.py — Added POST /api/patients/{id}/merge. It needs the exact displayed source label, both identifiers of the surviving patient, confirmed true and a reason of at least 20 characters. It refuses a source that has any signed revision, because a signed package cannot be re-bound. It moves cases, devices and handoffs inside one clinic, deletes the duplicate and audits the merge with both identifiers, the reason and the moved counts.
- Not verified — There is no merge screen in the workstation. The route was exercised only through tests.
- Next — CRIT-005, stolen staff session.
## 2026-12-15T01:45:00+05:30 · Buffy · CRIT-005

- server/app.py — Added POST /api/sessions/revoke with a same-clinic staff check, a written reason of at least 20 characters, confirmed true and an audit record with the account, reason and session count. Added GET /api/security/events with an allow-list of authorisation events, actor and time only, scoped to the caller's clinic.
- Not verified — No per-device binding, no re-authentication for release and no remote revocation of an installed phone plan. The routes have no workstation screen.
- Next — CRIT-006, false professional attestations.

## 2026-12-14T23:27:46+05:30 · Codex · CRIT-006 · v3 intake. Saved MASTER_BUILD_DIRECTIVE_V3.md unchanged. Reviewed dd623c1, ran tracker check, inspected repo and BLK-001. Previous dated test entries later than this session retained as reported history only. Plan full baseline, disposable AVD, clinic-scoped roster and lost-authority checks. Reopened broad assertions with missing UI, session reset, downstream binding or independent verification.

## 2026-12-14T23:29:32+05:30 · Codex · CRIT-006 and BUG-004. B3-PY and B3-STAFF passed. Added v3 digest check and independent verification fields. Found direct bundle download without patient gate. Preserve revision history but prevent unfrozen or stale distribution.

## 2026-12-14T23:33:39+05:30 · Codex · CRIT-006, BUG-004. Added server/professionals.py, server/004.sql, server/test_roster.py, app and bundle checks, revised synthetic authorization fixtures. T3-JVM passed. T3-BOOT-0 failed at System UI. Next wire existing CRIT-001–005 routes and roster into the browser and finish the muted device journey.

## 2026-12-14T23:36:04+05:30 · Codex · CRIT-006/BUG-004. Updated Governance.tsx, Counter.tsx, browser-test.mjs and server/bundle.py. Staff build 6.98s in .cache/web3, no write to the live dist. T3-AUTH-0 and T3-BOOT-1 need repeat.

## 2026-12-14T23:37:39+05:30 · Codex · COMP-001 through COMP-008. Reviewed primary research, listings and vendor descriptions. Add weighted matrix and marked unknowns to docs/COMPETITOR_BENCHMARK.md alongside actual current results. No superiority claim.

## 2026-12-14T23:42:02+05:30 · Codex · CRIT-006 / BUG-004 · SQLite 5 and registry controls

New registrar and checker for the synthetic counter. Recheck membership inside release operations. Preserve v1 archive parsing. Keep test scripts isolated. See T3-AUTH-1, T3-STAFF-1 and T3-AVD-2.

## 2026-12-14T23:44:58+05:30 · Codex · Android Keystore proof

T3-PROOF-1 passed after T3-AVD-2. Test the installed revision before regenerating any artifact. This flow imports the signed fixture into a temporary database to match the exact manifest. No signing key exported.

## 2026-12-14T23:47:29+05:30 · Codex · Identity v6 and session checks

Database-only guesses now also need a separate secret. DPAPI for Windows, restricted file on other systems. Only a verified backup can restore a lost key. Session token and role checked under write lock. Review display recomputes its binding. Two-staff ten-minute merge confirmation replaces the unsafe label-only check.

## 2026-12-14T23:49:58+05:30 · Codex · T3-MERGE-1 passed. Merge advances draft version and clears review. Signed records require archive management outside this workflow. Session revocation is checked after acquiring a write transaction. Keep startup and recovery tests isolated.

## 2026-12-14T23:51:25+05:30 · Codex · Source and benchmark

Block unsupported residual text in each original instruction even after clarification. Reject decimal suffix guesses and calendar errors. Reuse public synthetic image computations by content and index clinic jobs. No patient or provider cache.

## 2026-12-14T23:56:31+05:30 · Codex · CRIT-003 and engineering evidence

Authenticated GET /api/engineering reads an allowlist of tracker fields and measured artifacts. The staff Evidence tab filters statuses, risks, tests and comparisons. Cross-check clinical and independent dimensions separately. Product hold alerts added to History and Plan. Last Edge run used the isolated build and an ephemeral signer.

## 2026-12-15T00:02:54+05:30 · Codex · Signing key v7

Preserve original public key while wrapping PKCS#8 locally. On Windows use a domain-separated secret derived from DPAPI-protected key material. Require verified legacy signatures and matching public key at startup. Never automatically replace a missing issuer. Restore sessions cleared and queued work interrupted. T3-V7-1 passed.

## 2026-12-15T00:04:31+05:30 · Codex · Seven-chapter build

Added comparison, follow-up and measured evidence. Public results derive only from local selections. Comparison source is the same synthetic transition model as the workstation. No private API imports. Endpoint review found results received before supersession still counted as current.

## 2026-12-15T00:20:50+05:30 · Buffy · Audit and CRIT-021

- docs/transformation/PROGRESS_AUDIT.md — Exact audit of 162 records against Git and measured runs: 1 verified original limitation, 119 remaining, 42 additional records, 148 remaining tasks by priority, 0.83% engineering, 0% clinical.
- CRIT-021 VERIFIED — server/operations.py marks older revisions superseded and recomputes them against the latest, counts signed mismatch or help events that still need staff follow-up, and returns the recorded disposition. server/app.py adds the pharmacist review route with the case version and previous audit id, refuses duplicate or premature closure, and answers localOnly. apps/workstation/src/Intervention.tsx records the disposition and states that no phone is notified.
- Not verified — Response times, telephone escalation and night staffing. No independent security review of the route.
- Next — CRIT-014, unverified clock or time zone before scheduling.

## 2026-12-15T00:32:00+05:30 · Buffy · CRIT-014 CRIT-027

- apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt — Schedule.clock compares the wall clock with the monotonic clock and returns FIRST, OK, RESTART, ROLLBACK or JUMPED. A backward move or a jump over ten minutes suspends scheduling and the receiver refuses the alarm. Unreadable start or end dates now hold instead of throwing.
- Reminder.reconcile — records the last wall and monotonic values, keeps a clockHold message in device preferences, and clears it only when the check passes again. MainActivity shows the hold in the reminder settings.
- apps/android/app/src/test/java/org/techphantoms/dose/ClockTest.kt — eight tests cover drift, rollback, forward jump, restart, bad dates and a blocked acceptance.
- Not verified — No device clock change, no emulator journey, no view of the hold message on screen.
- Next — emulator clock journey for the DoseV3 image.

## 2026-12-15T02:15:00+05:30 · Buffy · CRIT-014 CRIT-027 CRIT-008

- Reminder.kt — added the HELD verdict and a persisted clockHeld flag, so a reboot after a clock change cannot clear a hold. Staff confirmation writes a new reference and re-arms the alarm.
- MainActivity.kt — the reminder panel shows the hold reason with a "Confirm device time" action.
- scripts/clock_journey.py, scripts/clock_restart.py — repeatable emulator checks through adb, saved state and the alarm manager, with screenshots and a clock restore.
- server/domain.py — extract() accepts proposed model fields and keeps one only when a source span supports it; untraceable() reports fields without a span. server/test_truth.py covers both paths.
- Not verified — No physical device, no independent security review, no hosted model wired to the span guard.
- Next — CRIT-009, completing the source-reconciliation gate.

## 2026-12-15T02:40:00+05:30 · Buffy · CRIT-011 CRIT-009

- server/domain.py — completeness() reports every field, its value, span count and a resolved flag, names the required fields that are missing and keeps the average beside the list. check() now adds "Unresolved <field>" and holds the plan. extract() already refuses a field without a span.
- server/app.py — POST /api/cases/{cid}/restore-source drops the clarification under the review role, clears the review, audits the dropped text and returns the new version.
- apps/workstation/src/Counter.tsx — the review tab shows the unresolved fields and a "Restore the original source text" action.
- Not verified — Neither new panel was opened in a browser.
- Next — browser view of the completeness alert and the restore action.

## 2026-12-15T06:51:03+05:30 · Codex · Local launch

Built Freebuff checkpoint f4b50a6 from the working checkout and started the verified Windows loopback launcher at port 8766. Reused the existing Tamil MP3s and signed revision 4 archive. No application code changes or new provider requests.

## V4-CLOCK · 2026-12-15T07:21:55+05:30

CRIT-014, CRIT-027, LIM-079

Made staff confirmation mandatory after clock jumps, checked clock reliability again at alarm delivery, guarded invalid dates and disabled notification channels. Consolidated guarded DoseV3 journeys with allowlisted preferences and restoration checks. Added the V4 scope and readiness renderer.

Files · scripts/tracking.py, scripts/release_scope.py, scripts/clock_journey.py, scripts/clock_restart.py, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt, apps/android/app/src/test/java/org/techphantoms/dose/ClockTest.kt

Remaining risk · Separate clock and timezone runs. No physical-device, vendor power-management or delivery guarantee. The clock is device-relative, not independently trusted.

## V4-SOURCE · 2026-12-15T07:24:56+05:30

CRIT-008, CRIT-011, LIM-021, LIM-026, LIM-027, LIM-030, LIM-031

Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.

Files · scripts/tracking.py, scripts/release_scope.py, server/app.py, server/domain.py, server/professionals.py, server/documents.py, server/scan_worker.py, server/test_prediction_guard.py, server/test_completeness.py, server/test_documents.py, ml/inference.py, requirements.lock, apps/workstation/browser-test.mjs, apps/workstation/src/Counter.tsx, apps/workstation/src/DocumentReview.tsx, apps/workstation/src/staff.css

Remaining risk · Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.

## V4-PACK · 2026-12-15T07:28:15+05:30

CRIT-019, LIM-039, LIM-040, LIM-042, LIM-047, LIM-018

Added two-sided replacement capture with image bounds, metadata stripping, fictional identifier check, batch and expiry, label review, quarantine, and an enforced paired-view requirement after capture. Rechecked both digests before issuance and handoff. Browser rehearsal uses revision images and blocks withdrawn, superseded and unverified media.

Files · server/app.py, server/product.py, server/bundle.py, server/pack_capture.py, server/test_pack_views.py, apps/workstation/src/PackViews.tsx, apps/workstation/src/Counter.tsx, apps/workstation/src/Practice.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs

Remaining risk · No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.

## V4-TRANSITIONS-AND-INTEGRITY · 2026-12-15T08:36:36+05:30

LIM-001, LIM-019, CRIT-013, CRIT-023

Added duration, weekdays and multiple daily times to the fictional transition comparison. The staff interface compares previous and current lines and displays exercise drafts. Authenticated patient-facing paths validate the stored revision signature and its clinical fields before returning media, handing off a plan or accepting a return.

Files · server/app.py, server/bundle.py, server/operations.py, server/returns.py, server/transitions.py, server/test_alignment.py, server/test_pack_views.py, server/test_patient.py, server/test_transitions.py, contracts/transition-v2.schema.json, apps/workstation/src/Counter.tsx, apps/workstation/src/TransitionReview.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs

Remaining risk · Multi-medication comparison and exercises remain read-only staff tools. Android issuance still supports one active medication. Independent clinical and cryptographic reviews and physical-device testing remain pending.

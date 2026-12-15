# Critical release readiness

**Engineering only. Do not deploy for clinical use.**

## Current release audit

2026-12-15T08:36:38+05:30 · development/dose-2-safety · parent 44680db501d34bc19d675fb7d09ca2bed17cfdc7

- Original · 1/120 verified, 119 remaining
- Additional · 18/42 verified, 24 remaining
- Critical release · 19/140 verified, 121 remaining
- Deferred · 0/22 verified, 22 remaining
- P0 · 19/64 verified, 45 remaining
- P1 · 0/60 verified, 60 remaining

Coverage counts include partial work. They do not certify an entire requirement.

- automated · 54/140 with at least one linked pass
- end to end · 23/140 with at least one linked pass
- physical device · 0/140 with at least one linked pass
- independent security · 0/140 with at least one linked pass
- clinical · 0/140 with at least one linked pass
- regulatory · 0/140 with at least one linked pass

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



### V4-CLOCK

Made staff confirmation mandatory after clock jumps, checked clock reliability again at alarm delivery, guarded invalid dates and disabled notification channels. Consolidated guarded DoseV3 journeys with allowlisted preferences and restoration checks. Added the V4 scope and readiness renderer.

Offline Gradle assembleDebug and testDebugUnitTest passed 30 JVM tests. On DoseV3 the first preflight rejected a 56-second baseline offset before mutation. The device-relative run passed backward change, process death, guide display during hold, same-boot correction, visible hold, authenticated recovery, forward jump, reboot and post-reboot correction. Both staff recoveries restored one alarm. Direct timezone property mutation failed to update Android's cached zone. Original epoch, timezone and automatic settings were restored. A separate run using cmd alarm set-timezone passed 5 checks including zero alarms abroad, one on return and no duplicate after repeated broadcasts.

Separate clock and timezone runs. No physical-device, vendor power-management or delivery guarantee. The clock is device-relative, not independently trusted.

### V4-SOURCE

Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.

25 targeted prediction, source and completeness tests passed. Three document tests passed including real PNG and two-line PDF OCR, altered preview, stale version, wrong patient and role rejection. The isolated Vite build passed. Edge passed 18 groups including restoration, file upload, new review, signing, media verification and corrective rehearsal after fixing file transfer and select locators in the test harness.

Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.

### V4-PACK

Added two-sided replacement capture with image bounds, metadata stripping, fictional identifier check, batch and expiry, label review, quarantine, and an enforced paired-view requirement after capture. Rechecked both digests before issuance and handoff. Browser rehearsal uses revision images and blocks withdrawn, superseded and unverified media.

The first source checkpoint backend run passed 259 tests and failed the stale HANDOVER check after the renderer changed during execution. All 11 tracker tests passed separately. Paired capture through a second signed bundle, damaged back view, withdrawal and blocked replay passed. Vite built successfully and 19 isolated Edge groups passed including two synthetic views and ten signed media digests.

No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.

### V4-TRANSITIONS-AND-INTEGRITY

Added duration, weekdays and multiple daily times to the fictional transition comparison. The staff interface compares previous and current lines and displays exercise drafts. Authenticated patient-facing paths validate the stored revision signature and its clinical fields before returning media, handing off a plan or accepting a return.

The isolated Vite build and 20 Edge groups passed. The interrupted full backend run reported 261 passes and two failures in fixtures that used unsigned revisions to exercise downstream identity checks. The fixtures now contain signed synthetic mismatches. The targeted follow-up also identified an import-order-dependent enum order in the transition schema. The shared order now matches the Draft model. The combined focused suite passed all 38 cases after both fixes.

Multi-medication comparison and exercises remain read-only staff tools. Android issuance still supports one active medication. Independent clinical and cryptographic reviews and physical-device testing remain pending.

## Next action

Extend the transition model to a separately versioned, professionally reviewed multi-medication release contract and verify Android import without weakening v1 compatibility. Keep the training comparison non-issuable until the signed contract and consumer checks pass.

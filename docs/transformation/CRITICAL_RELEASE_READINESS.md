# Critical release readiness

**Engineering only. Do not deploy for clinical use.**

## Current release audit

2026-12-15T07:21:56+05:30 · development/dose-2-safety · parent f4b50a6e61eb6c1d1b1bcb98719181e40a3e8696

- Original · 1/120 verified, 119 remaining
- Additional · 16/42 verified, 26 remaining
- Critical release · 17/140 verified, 123 remaining
- Deferred · 0/22 verified, 22 remaining
- P0 · 17/64 verified, 47 remaining
- P1 · 0/60 verified, 60 remaining

Coverage counts include partial work. They do not certify an entire requirement.

- automated · 47/140 with at least one linked pass
- end to end · 11/140 with at least one linked pass
- physical device · 0/140 with at least one linked pass
- independent security · 0/140 with at least one linked pass
- clinical · 0/140 with at least one linked pass
- regulatory · 0/140 with at least one linked pass

## Evidence and limits

See CRITICAL_RELEASE_SCOPE.md for open IDs and dependencies, TEST_RESULTS.md for
observations, RISK_REGISTER.md for harms and BLOCKERS.md for gates. Historical
measurements in ../performance-after.json and ../COMPETITOR_BENCHMARK.md are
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

## Next action

Verify exact typed model evidence and synthetic document ingestion through a disposable clinic and Edge. Keep hosted evaluation disabled.

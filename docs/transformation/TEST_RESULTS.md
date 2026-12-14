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

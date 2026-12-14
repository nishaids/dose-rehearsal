# Current state

2026-12-14T22:58:55+05:30 · Buffy · development/dose-2-safety · Git checkpoint c399c89a5f1d456b615b3148f97144d5cf210c2f

## Runtime and recovery

Windows PowerShell 7, Python 3.10.6, Node 24.14, Edge 159, JDK 21, Android 36.1 SDK and Gradle 8.13. FastAPI and SQLite WAL (server/001.sql user_version 2), Vite React TypeScript and lazy Three.js. Native Kotlin Compose and Room. Signed manifest v1 and return summary v1. No pending destructive migration. Keep existing drafts and revision 4 intact.

Run from the repository root in PowerShell. On a fresh Windows computer install the prerequisites in README.md and run .\scripts\setup.ps1 first. Never reset the live database to run tests.

```powershell
npm.cmd run build --prefix apps/workstation
# Only when the port is free
.\scripts\start.ps1
# Tests in a separate shell
.\.venv\Scripts\python.exe -m scripts.tracking --check
.\scripts\test.ps1
node apps/workstation/active-test.mjs
node apps/workstation/check-preview.mjs
```

Use http://127.0.0.1:8766/. This workstation retains its original listener. Staff browser tests route requests through a separate disposable clinic. APK output is artifacts/Dose-Rehearsal.apk. Android import, local rehearsal, reminders, signed withdrawals and manual summary transfer are fictional. No production server or release signing service.

## Working boundaries

Existing paths cover one fictional tablet replacement, source evidence, clarification, review, signed export, swapped retry and Tamil playback. The public guide is a preview. Historical airplane-mode evidence used a muted emulator. PIN, raw local issuer key, fixed patient, unsigned v1 returns, coarse clinical roles and lack of physical testing prevent deployment. The previous Android staff unlock needed an extra tap on one run. No established clinical outcomes.

Production extractor remains deterministic local keywords. OCR is fixture-based English. Saved staged Gemini checks and Sarah audio are available locally. The Adaption Qwen3.5-9B training result has no held-out hosted evaluation. Live entitlement has not been rechecked during this transformation. Keep external jobs off. See docs/providers.md and docs/verification.md for past runs only.


## Current task

CRIT-002 · NOT_STARTED · Incorrect medication-plan association.

Check signed subject and issuer

Last action — CRIT-001 verified with 9 automated checks and a browser release run; LIM-081 and LIM-091 reclassified to record their open verification gaps.

Next action — Simulate a wrong revision pointer and reject case and revision mismatches against the latest signed receipt.

Files — server/bundle.py

Dependencies — —

Verification remaining — Simulate wrong revision pointer. Verify case and revision mismatch and reconcile latest signed receipt.

The active port 8766 runs the pre-2.0 Python process. Do not interrupt it. This build is not for clinical care. No Android emulator image or physical device was available on this computer during this session.

Clean at this checkpoint. Patient identity (schema v4), the release gate and the frozen handoff are committed. No emulator AVD and no adb device were available, so Keystore, PIN lockout persistence and emulator journeys stay open under BLK-001.

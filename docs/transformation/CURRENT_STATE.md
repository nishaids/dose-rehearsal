# Current state

2026-12-14T23:42:02+05:30 · Codex · development/dose-2-safety · Git checkpoint bb5a2d5425fc3eeae4180573379b9756ad3e6134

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

CRIT-004 · IN_PROGRESS · Duplicate patient records.

Unique organization patient key

Last action — Inspected unkeyed scrypt and automatic demo association

Next action — Harden identity digest storage and clinic binding. Verify merge UI and stale selection.

Files — server/patients.py, server/store.py, scripts/backup.py

Dependencies — —

Verification remaining — Old synthetic identities still match after upgrades. Lost key blocks access. No cross-tenant bind or orphan reassignment.

Keep PID 9652, live dist, local credentials and revision 4 unchanged. Never use old code against upgraded data. Do not push.

Local checkpoint plus ongoing signed return harness and comparison evidence. Check git status.

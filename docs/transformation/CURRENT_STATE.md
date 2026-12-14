# Current state

2026-12-14T23:29:32+05:30 · Codex · development/dose-2-safety · Git checkpoint dd623c129fcde68bd5fdb64dd07c656849784887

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

CRIT-006 · IN_PROGRESS · False professional attestations.

Independent signed review

Last action — Reproduced 162 pytest cases and 8 staff groups. Found BUG-004 and initialized a separate DoseV3 emulator.

Next action — Create v5 professional roster migration and gate review, approval, withdrawal and release. Re-check credential expiry and actor separation within the write transaction.

Files — server/004.sql, server/professionals.py, server/app.py, server/bundle.py, server/test_roster.py, apps/workstation/src/Counter.tsx

Dependencies — —

Verification remaining — No self-verification, no expired or unauthorized issuers, bind roster snapshot, independent reviewer and explicit simulation, check cross-clinic denial and staff browser flow.

Existing server must remain live. SQLite schema 4 at dd623c1. Legacy demo data must never be migrated in place during tests. No real professional credentials verified.

3.0 directive, tracker, IDs and agent instructions ready to commit. No application edits since dd623c1.

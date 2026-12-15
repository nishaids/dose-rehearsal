# Current state

2026-12-15T07:24:58+05:30 · Codex · development/dose-2-safety · Git checkpoint 1af1a00f1e0f2d34a25aa2997f0beba91364fdd5

## Runtime and recovery

Windows PowerShell 7, Python 3.10.6, Node 24.14, Edge 159, JDK 21, Android SDK 36.1 and Gradle 8.13. Vite, React, Three.js, FastAPI, SQLite WAL, Compose and Room. Version 6 follows the device (3), patient (4) and simulated registry (5) migrations. Identity protection wraps legacy salted hashes with a separate HMAC key. Back up before upgrading. Never reopen an upgraded directory with old code.

From the repository root, keep the existing 127.0.0.1:8766 process and dist unchanged. Run these isolated checks in a new PowerShell window.

```powershell
.\.venv\Scripts\python.exe -m scripts.tracking --check
.\.venv\Scripts\python.exe -m pytest -q server
npm.cmd run build --prefix apps/workstation -- --outDir ../../.cache/web3
$env:DOSE_ISOLATED_BUILD='1'
node apps/workstation/browser-test.mjs
```

The isolated staff browser suite uses a temporary ASGI clinic and intercepted build assets. It does not upgrade the listener. Local debug artifact artifacts/Dose-Rehearsal-3-debug.apk is tied to the locally provisioned issuer. Use a paired synthetic bundle. The demonstration does not validate the live revision 4 under new rules.

## Working boundaries

Only a fictional tablet replacement can be issued. Multi-product comparison is separate. Current release needs separate synthetic reviewer and issuer accounts and a frozen two-identifier handoff. Staff can manually transfer a signed receipt and practice result. Legacy summaries remain unverified. Local issuer is still an unencrypted key. No production use. No recovery or physical-device sign-off. Emulator used muted audio.

The local deterministic extractor stays active. OCR is fixture-based English. Existing staged Gemini checks and Sarah audio do not establish identity or clinical suitability. Keep the Adaption checkpoint disabled pending hosted evaluation. Never echo credentials. No new paid jobs. See docs/providers.md and docs/verification.md for earlier runs.


## Current task

CRIT-019 · PARTIALLY_IMPLEMENTED · Physical packaging and virtual image mismatch.

Verify current pack revision

Last action — Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.

Next action — Bind paired fictional package photographs and expiry to the signed media and prevent stale browser replay. Verify tampering, wrong code and quarantine in a disposable clinic.

Files — server/app.py

Dependencies — —

Verification remaining — Simulate repackaging. Verify compare photos at handoff and reconcile with dispenser.

Keep the existing loopback service on port 8766 running. Use disposable staff data, isolated builds and DoseV3 only. Never publish secrets, private files or clinical claims.

Checkpoint on development/dose-2-safety against parent 1af1a00. Check git status --short and git log -2 before continuing.

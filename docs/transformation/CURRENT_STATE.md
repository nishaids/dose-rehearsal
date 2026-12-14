# Current state

2026-12-14T23:51:25+05:30 · Codex · development/dose-2-safety · Git checkpoint 297f9d8627e74760865beb3ff2ef14fb09482087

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

CRIT-003 · IN_PROGRESS · Correct drug but wrong formulation.

Bind formulation and images

Last action — Found transition comparison isolated from active plan signing.

Next action — Bind a checked synthetic counter product to review, issuance and frozen download. Exercise wrong strength, unknown code, replaced authority and withdrawal.

Files — server/product.py, server/app.py, server/professionals.py, apps/workstation/src/Counter.tsx, server/test_product.py

Dependencies — —

Verification remaining — No review on uncertain product. Subsequent quarantine blocks older exports. Preserve signed withdrawal and test a corrected match.

Keep PID 9652, live dist, local credentials and revision 4 unchanged. Never use old code against upgraded data. Do not push.

Source guards and benchmark changes. Competitor review staged separately.

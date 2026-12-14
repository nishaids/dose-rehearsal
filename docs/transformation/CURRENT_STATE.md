# Current state

2026-12-14T23:49:58+05:30 · Codex · development/dose-2-safety · Git checkpoint f5b14c26d7bf147d699409f08b437ca2d3f70c0c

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

CRIT-007 · IN_PROGRESS · Contradictory source documents.

Require attributed resolution

Last action — Observed unsupported text outside recognized spans disappears when a clarification is added.

Next action — Benchmark the local extractor, cover unsafe source phrases, negative wording, invalid decimals and ambiguity. Measure evidence route before and after.

Files — server/domain.py, scripts/benchmarks.py, server/test_source_guard.py

Dependencies — —

Verification remaining — Unknown or negative wording cannot be cleared by clarification alone. Freeze baseline labels and measure abstention and source spans.

Keep PID 9652, live dist, local credentials and revision 4 unchanged. Never use old code against upgraded data. Do not push.

Local implementation checkpoint. Benchmark, source and comparison work pending.

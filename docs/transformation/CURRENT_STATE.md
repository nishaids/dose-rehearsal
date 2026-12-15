# Current state

2026-12-15T08:36:38+05:30 · Codex · development/dose-2-safety · Git checkpoint 44680db501d34bc19d675fb7d09ca2bed17cfdc7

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

LIM-019 · PARTIALLY_IMPLEMENTED · Multiple medication changes

Represent started, continued, modified, suspended, replaced and discontinued medicines within the same treatment plan.

Last action — Added duration, weekdays and multiple daily times to the fictional transition comparison. The staff interface compares previous and current lines and displays exercise drafts. Authenticated patient-facing paths validate the stored revision signature and its clinical fields before returning media, handing off a plan or accepting a return.

Next action — Extend the transition model to a separately versioned, professionally reviewed multi-medication release contract and verify Android import without weakening v1 compatibility. Keep the training comparison non-issuable until the signed contract and consumer checks pass.

Files — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json

Dependencies — LIM-001

Verification remaining — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.

Keep the existing loopback service on port 8766 running. Use disposable staff data, isolated builds and DoseV3 only. Never publish secrets, private files or clinical claims.

Checkpoint on development/dose-2-safety against parent 44680db. Check git status --short and git log -2 before continuing.

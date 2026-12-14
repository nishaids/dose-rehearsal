# Dose Rehearsal

Tech Phantoms · Rajalakshmi Engineering College · Unscripted ’26 · Track 02 · Care for Patients Who Can’t Read

A fictional discharge-counter exercise for an adult named Meena. One daily replacement pack, one to three whole tablets, morning or evening, optional food cue, explicit dates and an optional separately entered clock. The counter uses Three.js cartons with a ring and twin stripes. The signed guide keeps its original Blender pack images. [Design and reference frames](docs/visual-reference.md) · [Verification by feature](docs/verification.md). eSpeak NG is limited to isolated engineering tests. The fictional demo uses Sarah from ElevenLabs with wording approved by the user. The signed [revision 4](artifacts/Dose-Rehearsal-Sarah-r4.dose) is for a separate demo installation. [Latest live results](docs/providers.md) · [Playback test](artifacts/sarah-device.json). A qualified pharmacist and a fluent Tamil speaker must check all instructions, photos, voice clips and meanings before supervised use.

## Start on this Windows laptop

Use PowerShell 7 from the project root. The installed environment already contains Python 3.10.6, Node 24.14, JDK 21.0.10, Android SDK platform 36.1, build tools 35 and 36 and Microsoft Edge. The backend binds to loopback only. Stop a foreground server with Ctrl+C. If the URL already opens, use that running instance.

```powershell
Set-Location -LiteralPath 'D:\Nishanth 2nd year projects\Vit Hack Med'
.\scripts\start.ps1
```

Open [the walkthrough](http://127.0.0.1:8766/), [the direct rehearsal](http://127.0.0.1:8766/#rehearsal) or [the pharmacy counter](http://127.0.0.1:8766/#counter). Use a separate browser profile for presenting, or sign out before handing over. The presenter needs no login. A second clinic exists solely for access-isolation checks.

For a fresh checkout, install the listed tools, then run the following. Setup requires package downloads. Runtime with existing dependencies and a built UI works offline. The app uses local fonts. Setup creates a unique issuer and random demo credentials under .private on first use. Provisioning writes only the issuer public key into Android resources. The phone sets its own staff PIN at first handoff and keeps only a salted hash; no PIN or PIN digest is compiled into the APK. A different issuer requires its own rebuilt APK.

The repository includes the fictional signed bundle used by the web preview. The original checkout also holds the matching APK, provider recordings and evidence under `artifacts/` and `.private/`. Links to those local files apply to that checkout. Fresh installations use their own issuer and require matching, reviewed audio before issuing plans.

```powershell
Set-Location -LiteralPath 'D:\Nishanth 2nd year projects\Vit Hack Med'
.\scripts\setup.ps1
.\scripts\build-android.ps1
.\scripts\start.ps1
```

Read these files privately, away from the projected display. Use the pharmacist account to sign in. At the phone’s gear icon the first staff visit sets that phone’s own PIN, which only the phone stores. .private/device-pin.txt is the disposable emulator PIN used by the automated journeys and is never sent to a device.

```powershell
Get-Content -LiteralPath .\.private\demo-logins.json
Get-Content -LiteralPath .\.private\device-pin.txt
```

### Voice and account setup

The [Tamil review page](http://127.0.0.1:8766/tamil-preview) displays the script even without samples. [Provider instructions](docs/providers.md) cover the masked credential prompt, smoke checks and listening workflow. Use Windows PowerShell 5.1 or newer. A restart uses the local process record and the Windows listener table. It refuses to stop a different process or interrupt pending provider jobs.

```powershell
powershell.exe -NoProfile -File .\scripts\configure-providers.ps1
powershell.exe -NoProfile -File .\scripts\start.ps1
```

Use the existing server on port 8766. Run `node apps/workstation/active-test.mjs` and `node apps/workstation/check-preview.mjs` for read-only journey and audio checks. Run `node apps/workstation/browser-test.mjs` for the staff path. It uses that same frontend, routes staff calls to a temporary FastAPI clinic over a pipe and deletes its test records on exit.

## Issue and transfer a plan

1. In Plan, inspect both packs and notes. “Read a printed fixture” runs local Tesseract. Blurred and handwriting cases route to transcription. “Local extraction and evidence spans” shows saved source matches. A missing quantity blocks publication.
2. Use **Use fictional clarification** on the seed case, verify the quantity, pack, time and food, then **Save draft**. This staged response comes from the fictional case card. For a changed scenario record a complete unambiguous instruction and the clarifying professional. The baseline supports English and limited Tanglish vocabulary. Missing or conflicting details require resolution. If you need an alarm, enter a confirmed clock in Dates and reminder time. The staged technical test uses 18:30 IST.
3. In Voice, verify the Tamil script and each rehearsal prompt. **Import Sarah’s recordings** fills missing clips from the verified r4 archive for the matching demo. Use the preset wording, no dates, and no reminder or 19:30 IST. Other instructions need matching consented recordings. Listen through the narration, verify the field summary and cue meanings, then a fluent reviewer can attest and **Record review**. The pharmacist selects **Approve and sign**. Draft edits reset review. History stores the issued snapshot and download. A withdrawal requires another signed transfer.
4. Install [the debug APK](artifacts/Dose-Rehearsal.apk) on an Android 9+ test phone. For USB debugging with one authorized device, use the following. Change the file name to the one downloaded from History.

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb devices
& $adb install -r '.\artifacts\Dose-Rehearsal.apk'
& $adb push "$env:USERPROFILE\Downloads\Meena-r1.dose" '/sdcard/Download/Meena-r1.dose'
```

5. Open Dose Rehearsal → gear → device PIN → **Import signed plan** → Downloads → the .dose file. Check the revision and select **Open patient view**. On the word-free home screen choose the pointing hand for practice or play for the guide. Choose the two-square icon for both packs, one dot and the evening skyline. The circle and stripes swap positions after retry. Select the circle, one tablet and the moon. The guide shows the approved pack only. Try airplane mode, close and reopen the app and tap play. The turtle slows playback, the plus enlarges pictures and the raised hand opens silent assistance. The handshake asks for in-person handoff. Help is recorded locally.
6. Unlock staff view to inspect the first attempt and retry, select a supported practice date, opt into a separate caregiver session, configure reminders or manage an explicitly consented question. Recorded questions stay in app-private storage addressed by circle pack and revision. Retention is 1, 7 or 30 days checked on resume. **Return this summary** uses the Android file picker. Copy the JSON by USB to the laptop, then choose **Follow-up → Import a phone summary**. The workstation scores against that revision, deduplicates the session UUID and exports synthetic metrics. Treat summaries as staff-carried demo input. They are validated and rescored but have no device signature.
7. The automated [engineering bundle](artifacts/engineering-fixture.dose) is for an isolated disposable app installation. Its test database uses the same case identifier and starts at revision 1. An unrelated revision 1 issued by the counter will conflict. Use a fresh test installation for each independent series or issue successive revisions from the same counter. Never substitute an automated review for human review.

## Reminders and recovery

The app has no Internet permission. It checks runtime notification permission and shows the OS ringer, notification volume, interruption filter, configured clock and next due epoch in milliseconds. A private channel posts a generic notification. Tap it to open the current guide. The separately opted-in generic spoken cue requires compatible sound settings. Test chime requests a one-off inexact alarm ten seconds ahead when enabled and the course is active. Android can defer or silence it. Regular scheduling resumes on delivery or the next reconciliation. The demo always uses inexact AlarmManager timing and requests no special exact-alarm access.

Asia/Kolkata is fixed. A different zone with different rules suspends scheduling. Staff must check the plan and restore the supported zone before enabling reminders again. No automatic conversion occurs. Room stores the verified manifest and chunked media in a transaction. A failed import leaves the prior revision. Reconciliation reads persisted active state at install, launch, boot and clock or zone change. The receiver verifies case, revision, due time, validity and a 15-minute delivery window. A disconnected phone learns of revisions only on import. After Android force-stop, reopen the application to restore scheduling.

## 90-second presentation

| Time | What to do |
|---|---|
| 0–15 s | Show the two packs. Ask which one Meena will choose. Try Meena’s case opens practice immediately. Scroll to check the two saved Gemini images and show the clarification. |
| 15–40 s | In the staff profile show the omitted quantity and the fictional clarification. Show actual Evidence statuses. Without verified provider artifacts, demonstrate the keyword baseline, staged blur comparison and Tamil script preview. Use a previously human-reviewed revision when available. |
| 40–70 s | Let the judge choose both packs, one dot and evening. Inspect the extra-old-pack mismatch. Read the explanation and retry with the circle on the opposite side. |
| 70–90 s | Replay the saved Tamil guide. Open How it reaches Android for the signed download and an actual emulator capture. Show the separate test app in airplane mode. State that pharmacist review is pending. |

For the technical demonstration configure 18:30, issue and import, enable the private reminder and test it. Change the approved fictional clock to 19:30, re-review and issue the successor. Import and check the changed single alarm. Then issue a withdrawal and import that revision. Check that no alarm remains. A reset restores the synthetic draft while preserving issued versions, returned data and the signing identity. The [43-second film](artifacts/Dose-Rehearsal.mp4) is a captioned offline presentation aid with Sarah’s Tamil narration. Audio by ElevenLabs. The [interactive story](http://127.0.0.1:8766/) lets judges enter the product directly.

## Test, reset and recover

```powershell
.\scripts\test.ps1
.\.venv\Scripts\python.exe -m scripts.reset
```

The suite runs pytest, a real Edge journey on port 8766 and Gradle assembly/JVM verification. The staff test uses an isolated database. After a frontend change, run `npm.cmd run build --prefix apps/workstation`. The existing launcher serves the new dist folder. The build command generates the signed isolated engineering fixture for Kotlin tests. For a clean disposable emulator named Dose with USB debugging, the scripts below continue sequentially from a fresh APK installation. They change airplane mode and set a test notification on that emulator. They assume the English Android system picker, 720 × 1280 and one AVD. The final check ends in the withdrawn state.

```powershell
.\.venv\Scripts\python.exe -m scripts.emulator_journey
.\.venv\Scripts\python.exe -m scripts.device_check
.\.venv\Scripts\python.exe -m scripts.return_check
```

Stop the counter before maintenance. Choose an unused destination and a strong passphrase. Restore creates a new directory, authenticates the encrypted archive, checks SQLite and clears old sessions. Keep the old data until verification.

```powershell
.\.venv\Scripts\python.exe -m scripts.backup save .\.private-demo-backup.enc
.\.venv\Scripts\python.exe -m scripts.backup restore .\.private-demo-backup.enc --destination .\.private-restored
$env:DOSE_DATA = (Resolve-Path .\.private-restored).Path
.\scripts\start.ps1
```

## Architecture and boundaries

```mermaid
flowchart LR
  Staff[React / Vite · localhost] --> API[FastAPI]
  API --> Store[(SQLite and private media)]
  API --> Rules[OCR · evidence · checks]
  Store --> Jobs[Single job worker]
  Jobs --> Providers[Staff-triggered Adaption · Gemini · ElevenLabs]
  API --> Signed[ECDSA P-256 signed ZIP]
  Signed -->|USB file picker| Vault[Android Room transaction]
  Vault --> Guide[Compose guide and practice]
  Vault --> Alarm[AlarmManager]
  Guide -->|Offline JSON return| API
```

```mermaid
stateDiagram-v2
  Draft --> Clarify : unresolved
  Clarify --> Draft : complete instruction
  Draft --> Reviewed : fields and Tamil voice checked
  Reviewed --> Draft : any edit
  Reviewed --> Issued : pharmacist signature
  Issued --> Draft : successor
  Issued --> Installed : valid newer revision
  Installed --> Installed : duplicate or rejected import
  Installed --> Rehearsal
  Rehearsal --> Rehearsal : explanation and retry
  Rehearsal --> Guide : match or skip
  Installed --> Withdrawn : signed withdrawal
```

The one SQLite migration is idempotent. Source, fields and clarification live in versioned JSON snapshots and audit events. Sessions are opaque, hashed and time-limited with HttpOnly, Strict cookies on the loopback origin. Non-GET requests require X-Dose-Action set to local and an acceptable browser origin. API failures use HTTP status plus detail. For example, PUT /api/cases/{id} takes version and draft, POST /api/cases/{id}/review takes version, audio hash and three affirmative review flags, POST /api/cases/{id}/approve takes the reviewed version. A stale update returns 409. GET /api/cases/{id}/bundle/{rev} returns ZIP. POST /api/results accepts a [session](contracts/summary-v1.schema.json), and the phone verifies the [signed manifest](contracts/manifest-v1.schema.json). The draft never controls an installed plan.

### Proposed study and measurement

Recruit 12–20 consenting adults, use matched fictional cases and counterbalance counselling order, case order and pack position. Compare usual counselling with counselling plus practice. Repeat after 24 hours, recording help, pack and quantity, counter time and independent opening. Count caregivers separately. The prototype represents one synthetic participant per case. Session counts and attempt counts can exceed participant counts. First independent success uses a matching first response and no reported assistance per attempted patient session. First pack and quantity ignores time errors. Old-pack choices include both. After-help success uses retries after corrective feedback divided by sessions with a retry. Assistance uses all patient sessions. Reopening is a returned, help-free event at least 24 hours after installation. Missing follow-up means no returned reopening evidence. Setup time measures case creation to first issue and includes idle time. No participants were enrolled. A pilot could measure usability, with clinical outcomes requiring separate research.

### Before any real deployment

Restrict this build to fictional demonstrations. Obtain independent clinical and Tamil review, supervised accessibility testing, consent and retention governance, commercial rights and an appropriate security and regulatory assessment. Replace the shared per-phone PIN with per-staff identity, the plain local demo login file, debug signing and workstation key file with managed provisioning, rotation, revocation and protected storage. Add authenticated device returns, endpoint hardening, tenant-specific trust roots, operational monitoring, a broader clinically validated parser, incident response, tested disaster recovery and a reliable process for disconnected withdrawals. The current template vocabulary, rendered packs and one fixed schedule limit generalization.

- [Provider checks, smoke tests, licensing and cost](docs/providers.md)
- [Measured results, reference observations and remaining checks](docs/verification.md)
- [Locked dependency inventory](docs/dependencies.md)

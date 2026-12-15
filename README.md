# Dose Rehearsal

Tech Phantoms · Rajalakshmi Engineering College · Unscripted ’26 · Track 02 · Care for Patients Who Can’t Read

A fictional discharge-counter exercise for an adult named Meena. One daily replacement pack, one to three whole tablets, morning or evening, optional food cue, explicit dates and an optional separately entered clock. The counter uses Three.js cartons with a ring and twin stripes. The signed guide keeps its original Blender pack images. [Design and reference frames](docs/visual-reference.md) · [Verification by feature](docs/verification.md). eSpeak NG is limited to isolated engineering tests. The fictional demo uses Sarah from ElevenLabs with wording approved by the user. The signed [revision 4](artifacts/Dose-Rehearsal-Sarah-r4.dose) is for a separate demo installation. [Latest live results](docs/providers.md) · [Playback test](artifacts/sarah-device.json). A qualified pharmacist and a fluent Tamil speaker must check all instructions, photos, voice clips and meanings before supervised use.

## Project layout and stack

```text
frontend/
  web/                 React + TypeScript + Vite workstation
  android/             Expo React Native app and Android development build
backend/api/            FastAPI service, domain rules, storage, and API tests
document_processing/    Local Tesseract OCR helper for printed fixtures
ml/                     Extraction datasets, inference, and evaluation
contracts/               Signed-plan and returned-summary schemas
fixtures/                Synthetic OCR, image, and audio inputs
scripts/                 Setup, launch, build, and demo workflows
docs/                    Design, verification, and provider notes
```

The Android patient app uses Expo SDK 58 with a React Native development build. Its document picker, Google sign-in, notifications, local files, and audio use native modules, so run it with the Expo development client rather than Expo Go. OCR remains local through Tesseract, and the existing ML datasets and evaluation remain under `ml/`.

## Fictional prescription workspace

Open `/#prescriptions` on the running web workstation and create a fictional patient account. Upload a JPG, PNG or PDF, or use the supplied text sample. Open `/#prescription-review` in the same workstation or another browser and sign in with the existing administrator credentials. Compare the draft with the original, resolve the flagged fields and confirm the time zone and times before approving a plan. The patient workspace shows the reviewed plan after refresh.

When a dose is in its session window, open its camera or choose a package photo. A matching package unlocks a separate quantity confirmation during the dose window. Scan results, quantities and adherence are persisted under the scheduled plan version. A one-hour, single-use invitation grants a separate account read-only caregiver access. The patient can revoke it at any time.

The new browser workflow uses the existing FastAPI service and SQLite store, with MongoDB for staff identity. The existing Expo app continues to support the signed offline rehearsal. Local transcription reads text PDFs and narrow fictional fixtures. A text fixture uses `name | strength | form | quantity unit | instructions`, one medicine per line. A fictional packaging fixture uses separate `BRAND:`, `STRENGTH:`, and `FORM:` lines. Other material can go to manual review. Browser reminders work while the page is open. Background Web Push additionally requires a secure browser origin, notification permission, egress to the browser's push service, and a `DOSE_WEB_PUSH_SUBJECT` mailto contact. Choose **Enable background reminders** in the workspace.

Use only fictional data. Originals are encrypted in the workstation store and expire after 30 days. Raw scan images are discarded after extraction. Gemini requires a backend `GEMINI_API_KEY` and verified zero-cash entitlement, expressed through `DOSE_GEMINI_ZERO_CASH=confirmed`. Set `DOSE_PRESCRIPTION_GEMINI_MODEL` only to a model supported by the configured project. Gemini outputs feed draft review and backend package matching. Requests without API access fall back to local OCR or transcription.

From the project root, run `.venv/bin/python -m pytest -q backend/api/test_prescriptions.py` on Linux and `npm run build --prefix frontend/web`. The Chromium runner is `frontend/web/prescription-test.mjs`. Run it against a disposable local Uvicorn and MongoDB database with `DOSE_TEST_URL`, `DOSE_TEST_CHROMIUM`, temporary administrator credentials and a fictional `DOSE_SMOKE_PACKAGE` image. The separate [provider runbook](docs/providers.md) covers Adaption credit, model, and checkpoint verification. Its training dataset targets the original fictional pack extractor.

## Run the web and Android apps on Windows

### Authentication and MongoDB

The web counter dashboard accepts only administrator email/password accounts. Set `DOSE_ADMIN_EMAIL` and `DOSE_ADMIN_PASSWORD` in a local `.env` file (copy `.env.example`) to provision the first admin; its password is stored as a scrypt hash. Android uses Google OAuth; the app sends the Google ID token to FastAPI, which verifies it and creates the user account on first sign-in. MongoDB stores admin and mobile profiles, hashed sessions, and auth events in the `dose_rehearsal` database. Open that database in MongoDB Compass to inspect them. Raw OAuth tokens and passwords are not stored.

Create a Google OAuth Web client ID in Google Cloud and set it as `GOOGLE_OAUTH_WEB_CLIENT_ID` in `.env` and `GOOGLE_WEB_CLIENT_ID` in `frontend/android/src/authConfig.ts`. The Android OAuth client also needs app package `org.techphantoms.dose` and the signing SHA-1 fingerprint registered with Google. `API_BASE_URL` in that same file defaults to the Android emulator host. For a physical phone, set `DOSE_API_HOST=0.0.0.0`, add the laptop's LAN IP to `DOSE_ALLOWED_HOSTS`, set `API_BASE_URL` to that LAN IP, and allow port 8766 through the firewall. MongoDB must be running locally or `MONGODB_URI` must point to your MongoDB deployment.

Use PowerShell 7 from the project root. The web workstation needs Python 3.10 or 3.11, Node 22.11+, and Microsoft Edge. Expo SDK 58 needs Node 22.13+ or 24.3+. Android development additionally needs JDK 17, Android SDK Platform 37, Android build tools 37, the pinned NDK, and a running emulator or USB-debugging phone.

### One-time setup

Start MongoDB locally or use a MongoDB connection URI. Copy the sample environment file, then enter your admin credentials and Google OAuth Web client ID. Put the same Google Web client ID in `frontend/android/src/authConfig.ts` as `GOOGLE_WEB_CLIENT_ID`. Register an Android OAuth client for package `org.techphantoms.dose` and the app's signing SHA-1. Keep `.env` private and do not commit it.

```powershell
Set-Location -LiteralPath 'D:\FSD\dose-rehearsal'
Copy-Item .env.example .env
notepad .env
notepad frontend/android/src/authConfig.ts
.\scripts\setup.ps1
```

### Run the web dashboard

In a PowerShell window, start FastAPI and the built web app:

```powershell
Set-Location -LiteralPath 'D:\FSD\dose-rehearsal'
.\scripts\start.ps1
```

Open [the dashboard](http://127.0.0.1:8766/#counter) and sign in with `DOSE_ADMIN_EMAIL` and `DOSE_ADMIN_PASSWORD` from `.env`. The presenter walkthrough is at [the home page](http://127.0.0.1:8766/). Keep the server running while using Android.

### Run the Android app

Start an Android emulator from Android Studio or connect a phone with USB debugging. The recommended `run-app.cmd` launcher below selects JDK 17 and the complete Android SDK automatically. It builds an Expo development client; Expo Go cannot load this app's native modules.

The combined launcher builds the debug app and starts it when a virtual or USB-connected device is available. Sign in on Android with Google; first sign-in registers the user. Import a signed `.dose` care plan from the plan/settings screen. The emulator API address is `http://10.0.2.2:8766`, configured in `src/authConfig.ts`. For a physical phone, set `DOSE_API_HOST=0.0.0.0`, add the laptop's LAN IP to `DOSE_ALLOWED_HOSTS`, set `API_BASE_URL` to that IP, and allow port 8766 through the firewall.

To run each service in its own PowerShell window instead, keep FastAPI/web running with `scripts/start.ps1`, then from `frontend/android` run `npx expo start --dev-client` to start Metro. In another window, run `npx expo run:android` to build/install the native development client and open it on the connected emulator. After the first native build, `npx expo start --dev-client` is enough for JavaScript-only changes. Use the JDK 17 selected by `run-app.cmd` (or configure `JAVA_HOME` to JDK 17) before building Android.

Run `scripts/setup.ps1` again after changing dependencies. It installs the Python and JavaScript packages, builds the web bundle, and generates the local Android signing key configuration. A fresh checkout uses its own issuer key and must use care plans signed by that key.

### One-click launcher

After one-time setup and OAuth configuration, double-click `run-app.cmd` in the project folder, or run it from PowerShell:

```powershell
Set-Location -LiteralPath 'D:\FSD\dose-rehearsal'
.\run-app.cmd
```

The launcher selects JDK 17 and a complete Android SDK, starts the backend/web server and Expo development server, builds the Android development APK, and installs/opens it when an emulator or USB device is connected. If Android prompts for SDK license acceptance, review and accept the terms in the launcher window. It prints the service ports and URLs. The web UI and backend use port **8766**; Expo Metro uses **8081**; Android Debug Bridge uses **5037**. Open `http://127.0.0.1:8766/#counter` for the admin dashboard and `http://127.0.0.1:8766/` for the walkthrough. Logs are written to `.private/logs`. If no Android device or configured AVD is found, it still builds the APK and prints instructions to create or connect a device before rerunning.

### Emulator camera and voice commands

On Windows, connect Iriun Webcam before starting `run-app.cmd` if you want to use the phone as a webcam. The launcher lists the host cameras available to Android Emulator and maps Iriun to the rear camera when it is listed. Otherwise it prefers the built-in laptop camera. The capture screens use the rear camera for prescriptions and package checks.

If the emulator is already running, apply the camera mapping with a cold restart:

```powershell
.\run-app.cmd -RestartEmulator
```

The launcher prints the selected camera. For a manual selection, pass `-CameraOverride webcamN` with the ID from the Android Emulator `-webcam-list` output. If the preview cannot start, the app offers a retry and a file picker. Run `powershell -NoProfile -File scripts/test-emulator-camera.ps1` to check camera selection against sample device lists.

Rebuild the Android development client to install the speech recognition module. In **Voice companion**, use **Read next dose** or choose **Listen for a command**. The screen lists commands for the selected language. Voice commands use on-device recognition on Android 13 or newer with a supported recognition service and installed language. The emulator also needs microphone access through its extended controls if you want to speak through the laptop microphone. Buttons provide the same navigation when voice input is unavailable.

### Voice and account setup

The [Tamil review page](http://127.0.0.1:8766/tamil-preview) displays the script even without samples. [Provider instructions](docs/providers.md) cover the masked credential prompt, smoke checks and listening workflow. Use Windows PowerShell 5.1 or newer. A restart uses the local process record and the Windows listener table. It refuses to stop a different process or interrupt pending provider jobs.

```powershell
powershell.exe -NoProfile -File .\scripts\configure-providers.ps1
powershell.exe -NoProfile -File .\scripts\start.ps1
```

Use the existing server on port 8766. Run `node frontend/web/active-test.mjs` and `node frontend/web/check-preview.mjs` for read-only journey and audio checks. Run `node frontend/web/browser-test.mjs` for the staff path. It uses that same frontend, routes staff calls to a temporary FastAPI clinic over a pipe and deletes its test records on exit.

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

5. Open Dose Rehearsal and sign in with Google. In plan/settings choose **Import signed plan** → Downloads → the .dose file. Check the revision and return to the patient view. On the word-free home screen choose the pointing hand for practice or play for the guide. Choose both packs, one tablet and the evening. Corrective feedback lets the patient retry. The guide shows the approved pack only. Try airplane mode, close and reopen the app and tap play. Slow playback, larger pictures and the raised hand for assistance are available. The app records practice and help locally.
6. In plan/settings, inspect the first attempt and retry, select a supported practice date, opt into a separate caregiver session, configure reminders or manage an explicitly consented question. Recorded questions stay in app-private storage addressed by circle pack and revision. Retention is 1, 7 or 30 days checked on resume. **Return this summary** uses the Android file picker. Copy the JSON by USB to the laptop, then choose **Follow-up → Import a phone summary**. The workstation scores against that revision, deduplicates the session UUID and exports synthetic metrics. Treat summaries as staff-carried demo input. They are validated and rescored but have no device signature.
7. The automated [engineering bundle](artifacts/engineering-fixture.dose) is for an isolated disposable app installation. Its test database uses the same case identifier and starts at revision 1. An unrelated revision 1 issued by the counter will conflict. Use a fresh test installation for each independent series or issue successive revisions from the same counter. Never substitute an automated review for human review.

## Reminders and recovery

The Expo development client uses a generic private notification on the device's inexact alarm scheduler. Notifications need runtime permission and can be delayed or silenced by Android. Reminders use the plan clock and are suspended outside Asia/Kolkata. The app schedules a daily reminder and refreshes it when the reminder setting or plan changes.

Asia/Kolkata is fixed. A different device time zone suspends reminders; no automatic conversion occurs. The React Native app verifies the signature, case, revision, and media hashes before saving the plan and media in app-private storage. It switches the active plan only after saving the new media. A disconnected phone learns of revisions only on import. Android may defer reminders or stop background work; reopen the app to reconcile the next reminder.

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

The suite runs backend tests, a real Edge journey, and Android Gradle assembly. The staff test uses an isolated database. After a workstation change, run `npm.cmd run build --prefix frontend/web`. The Android build provisions the matching issuer key before packaging. The Expo Android development build bundles successfully; it still needs verification on a device or emulator.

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

Restrict this build to fictional demonstrations. Obtain independent clinical and Tamil review, supervised accessibility testing, consent and retention governance, commercial rights and an appropriate security and regulatory assessment. Replace the demo PIN digest, plain local demo login file, debug signing and workstation key file with managed provisioning, rotation, revocation and protected storage. Add authenticated device returns, endpoint hardening, tenant-specific trust roots, operational monitoring, a broader clinically validated parser, incident response, tested disaster recovery and a reliable process for disconnected withdrawals. The current template vocabulary, rendered packs and one fixed schedule limit generalization.

- [Provider checks, smoke tests, licensing and cost](docs/providers.md)
- [Measured results, reference observations and remaining checks](docs/verification.md)
- [Locked dependency inventory](docs/dependencies.md)

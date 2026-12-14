# Verification ledger · 14 December 2026

Windows laptop, Python 3.10.6, Node 24.14, JDK 21.0.10 and local Edge headless 159.0.4402.55. The Android tests used the installed Android 37 x86_64 Google APIs 16 KB page image, two virtual cores, 2 GB guest RAM and a 720 × 1280 screen at 320 dpi. This was a headless, muted virtual device.

| Area | Observed result | Evidence |
|---|---|---|
| Backend and contracts | 45 passed in the locked Python environment. One Starlette test-client warning about the AnyIO BlockingPortal alias. | [pytest output](../artifacts/backend-tests.txt) |
| Android | 12 JVM tests passed. Shared Python/Kotlin scoring, Python-issued signature, manifest keys, corrupt and truncated files, unknown paths, size cap, wrong case, duplicate/same-revision conflict, older versions, bounded dates, fake clock, disabled permissions and stale events. | [JUnit XML](../artifacts/android-jvm.xml) |
| APK | Debug APK assembled with Gradle 8.13 and verified with Android apksigner v2. SHA-256 42cc233f0602786689ce30e5676e0eca86322d7c505a830667b66ebe276aaad4. | [Signature check](../artifacts/apk-signature.txt) |
| First journey | Installed the APK from scratch on the test emulator. Automated fictional review through FastAPI, signed file through the Android picker, both packs, retry, force-stop in airplane mode and Tamil replay control. Staff view verified the stored mismatches. | [Journey](../artifacts/emulator-test.txt) · [Results screen](../artifacts/android-results.png) · [Guide](../artifacts/android-offline-guide.png) |
| Reminder and recovery | Notification permission granted. A real AlarmManager test posted a notification with the keyguard showing and the screen asleep. Android file return imported once and detected a duplicate. Revision 2 changed the one RTC alarm. Airplane-mode cold start and the replay control were exercised on both revisions. A staff unlock after replay needed a second tap. Signed withdrawal 3 left zero. | [Device log](../artifacts/device-check.txt) · [Return and revisions](../artifacts/return-check.txt) · [Withdrawal](../artifacts/android-revision-3.png) |
| Browser | Edge on the live production build. Both attempts and playback passed in desktop WebGL, mobile WebGL, reduced motion and disabled WebGL. Eight staff checks used a disposable ASGI clinic with a real signer. | [Results](../artifacts/browser-test.json) · [Build](../artifacts/web-build.txt) · [Gallery](../artifacts/story-clarified.png) |
| Film | 43 seconds, 1280 × 720 H.264, 24 fps and AAC. Original captures and captions, with Sarah’s question, mismatch correction and replay guide. Both streams decoded without errors. | [Walkthrough](../artifacts/Dose-Rehearsal.mp4) |

## Resource measurements and limits

[Raw browser report](../artifacts/active-journey.json) covers ten viewport sizes from 320 to 1920 pixels wide. The entry action became visible in 361 ms at 1440 px and 246 ms at 390 px on this laptop. Single Edge observations include browser scheduling. The software WebGL scene drew 3,466 triangles in 27 calls. The 241.75 kB main JS bundle compresses to 78.15 kB. The lazy 509.52 kB Three.js chunk compresses to 131.08 kB and triggers the Vite 500 kB warning. Reduced motion skipped the scene import. Both [reduced motion](../artifacts/fallback-reduced.png) and [denied WebGL](../artifacts/fallback-noGL.png) used locally captured stills. Simulated context loss also restored the still view.

No physical phone was connected. Audible Tamil accuracy, speaker or headphone delivery, notification vibration and speech, the 500 ms cached-audio target, phone cold-start timing, device-specific restarts, Doze, actual timezone transitions, permission denial on hardware, microphone and TalkBack/switch use remain unverified. The fake-clock suite covers scheduling rules. Real reboot, process death during Room commit and 24-hour follow-up were not exercised. The automated file interruption test truncates staged input. The user approved Sarah and the eight Tamil lines. No pharmacist attestation, independent listening assessment or pilot results have been recorded.

## Acceptance by feature

The statuses below apply to the exact checks described. No physical-device verification or human approval is recorded. The automated signing tests use isolated data. The signed [Sarah revision 4](../artifacts/Dose-Rehearsal-Sarah-r4.dose) continues the isolated fictional demo series only. It preserves the signed revision 2 fields and the 19:30 reminder. The device held active revision 2 at the start of the new run, despite the earlier run observing withdrawal 3 before shutdown. A Room database check compared all ten media digests and the manifest after import. After a force-stop in airplane mode, the replay control started a player under the app UID. [Device verification](../artifacts/sarah-device.json) · [Cold replay](../artifacts/sarah-airplane.png) [Active production-build journey](../artifacts/active-journey.json) exercised both packs, the extra-old-pack heading, opposite pack order on retry, correction and the replay control. All eight preview files and the downloaded archive matched the saved release. [Staged photo and clarification](../artifacts/story-clarified.png) use saved results. On a fresh check the emulator already held r4. System UI timed out during startup. After selecting Wait, the repeat check passed [media verification and airplane-mode cold replay](../artifacts/android-replay-test.txt). The emulator was muted.

| # | Feature | Status | Evidence and limits |
|---|---|---|---|
| 1 | Clinic and staff workspace | Browser verified | Sign-in, saved draft and signed download. Cross-clinic isolation checked by backend tests. |
| 2 | Printed note intake | Implemented but unverified | OCR fixtures and manual transcription path. No new end-to-end scan run. |
| 3 | Adaption drafting | Training succeeded, serving pending | One authorised iteration finished. Provider win rate was 21.08%. Held-out extraction accuracy remains unmeasured. [Run record](../artifacts/adaption-run.json). The baseline remains active pending a served checkpoint and matched evaluation. |
| 4 | Clarification and safety rules | Browser verified | Missing quantity, fictional clarification and persistence. Backend tests cover conflicts. |
| 5 | Gemini photo quality | Browser verified | [Live Gemini results](../artifacts/gemini-pair.json) flagged the staged blur and accepted the retake. HTTP 429 and timeout are controlled simulations. |
| 6 | Approval and signed version history | Browser verified | Automated fictional review and download. A real reviewer must sign the new voice revision. |
| 7 | Spoken Tamil and ElevenLabs | Browser verified | Two real stock voices via MCP. Sarah selected by the user. [Playback and hashes](../artifacts/tamil-preview.json) of all ten MP3 files verified. All three API credentials passed read-only checks from the launcher. The current launcher handles an assignment prefix. This redesign reused all clips. |
| 8 | Word-free guide and offline playback | Emulator verified | Sarah revision 4 cold replay started on the muted AVD. No physical listening claim. |
| 9 | Practice | Emulator verified | Both packs, quantity and evening, then the circle. Browser also asserted the initial and swapped positions. |
| 10 | Mismatch and second attempt | Emulator verified | Stored extra_old_pack then match. File return rescored the same result. |
| 11 | Help and accessibility | Browser checks passed | Five silent choices, missing-pack flag, text-free controls and Tamil accessible names. TalkBack, switch, enlarged view, haptics and user comprehension remain open. |
| 12 | Reminder | Emulator verified | Notification posted with screen asleep and swipe keyguard showing. No sound or vibration claim. |
| 13 | Supersession and withdrawal | Emulator verified | Revision 2 had one different RTC alarm, cold replay and persisted version. Revision 3 left zero. No observation across an entire day. |
| 14 | Follow-up practice and caregiver | Browser checks passed | Consent gate, missing pack, skip and staff results tested. Date rollover and optional recorded question need a full device exercise. |
| 15 | Returned sessions and outcomes | Emulator verified | File picker summary accepted once, duplicate ignored. Staff tab browser verified. No pilot data. |
| 16 | Interactive story and technical evidence | Browser verified | Walkthrough into rehearsal, gallery and evidence panel. Captioned film contains three ElevenLabs cues. |

### Outstanding phone test

On a clean test install, import two successive human-reviewed revisions from the same issuer. Lock the screen for a private chime, replace the old schedule and confirm silence at its old time. In airplane mode cold-start, check the newer circle pack and hear the complete Tamil guide over speaker and headphones. Check TalkBack, haptics, help, caregiver consent and file return. Reboot and test withdrawal.

## Reference observations

[Frame notes and PictureRx benchmark](visual-reference.md) cover 0, 2, 5, 8, 11 and 13 seconds. See the [opening](../artifacts/story-start.png), [interactive rehearsal](../artifacts/rehearsal-packs.png), [mismatch](../artifacts/rehearsal-explanation.png) and [home preview](../artifacts/story-end.png).

## Dependencies and operational limits

The [inventory](dependencies.md) lists installed npm and Python metadata. package-lock.json and requirements.lock pin the two environments. The Gradle wrapper pins the distribution and checksum. Android dependencies are pinned directly in app/build.gradle.kts. Resource figures below are planning estimates where no measurement is indicated.

| Group | Purpose, licence and cash boundary | Hardware and replacement |
|---|---|---|
| React, React DOM, Vite, TypeScript and Three.js | Web app, compiler and optional renderer. MIT or Apache-2.0 as listed. Local, ₹0. | CPU browser, optional WebGL. Poster and normal links work without WebGL. |
| DM Sans, Instrument Serif, Lucide and fflate | Local typography, icons and verified demo WAV extraction. OFL, ISC and MIT respectively. | Browser. The archive reader loads on demand. |
| Python, FastAPI, Starlette, Pydantic, HTTPX, Uvicorn, Multipart, SQLite and cryptography | API, validation, local DB, signing and encrypted backup. Python PSF, SQLite public domain, library licences in inventory. Local, ₹0. | One CPU worker. Allow a few hundred MB for typical demo use. Replacement requires a compatible local store and P-256 verifier. |
| Tesseract 5.5.4, tessdata_fast English, tesserocr, Pillow | Local OCR and staged photo preparation. Tesseract and English data Apache-2.0, bindings and imaging licences in inventory. ₹0. | CPU, about 4 MB of language data. Manual transcription and visual inspection are available. [English data](https://github.com/tesseract-ocr/tessdata_fast) |
| eSpeak NG and espeakng-loader | Local Tamil test WAV creation. eSpeak NG GPL-3.0-or-later. Check loader distribution rights before redistribution. No synthesizer is bundled in the APK. | CPU. Consented PCM recordings can replace the generated WAVs. |
| Gradle, Android Gradle plugin 8.13.2, Kotlin 2.2.21, Compose Material 1.8.3, Activity 1.10.1 and Room 2.7.2 | Native build, UI and persistence. Apache-2.0 tooling and AndroidX. Installed SDK and emulator subject to Google SDK terms. JDK subject to distribution licence. ₹0 incremental demo build. | 2 GB Gradle heap and two workers. Use the provided APK to avoid a local rebuild. |
| JUnit 4.13.2, org.json 20250517, Playwright, pytest, jsonschema | Test-only JVM and browser automation, schema and backend validation. JUnit EPL-1.0, org.json public-domain declaration, others in inventory. Installed Edge under Microsoft terms. | CPU. Manual device and browser verification supplements automation. |
| Blender 5.3, FFmpeg, pypdf | Original prop renders, local film assembly and brief inspection. Blender GPL, FFmpeg build-dependent LGPL/GPL, pypdf BSD. No runtime dependency. | CPU rendering. Prebuilt JPG/WAV/MP4 assets are supplied. |
| Adaption, Gemini and ElevenLabs | Optional network execution after explicit staff action. Terms, spend boundaries and replacements are in [provider notes](providers.md). | Hosted processing only. No local GPU requirement. |

A production release requires renewed verification of all commercial, model and media licences and SDK redistribution terms.

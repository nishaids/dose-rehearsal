# Dose Rehearsal · redesign handoff

[Start the story](http://127.0.0.1:8766/) · [Review](http://127.0.0.1:8766/#notes) · [Practise](http://127.0.0.1:8766/#rehearsal) · [Listen at home](http://127.0.0.1:8766/#guide) · [Staff](http://127.0.0.1:8766/#counter)

This is a fictional training case. The public exercise reads a verified copy of signed demo revision 4. The staff workspace reads the local clinic. The automated approval test uses a separate database and temporary signing key. It cannot issue a clinical attestation or write that approval to the workstation.

## Changed files

| Location | Purpose |
|---|---|
| apps/workstation/src/main.tsx, Story.tsx, Scene.ts | Navigation, four chapters, shared camera, textured packs, phone, static fallback and Android transfer dialog |
| apps/workstation/src/style.css, story.css, staff.css | Responsive layout, text-free patient controls and staff workspace |
| apps/workstation/src/Practice.tsx, Counter.tsx, Voice.tsx | Choice comparison, swapped retry, revision audio, local import, review gates, help and consent |
| apps/workstation/src/case.json and scripts/story_data.py | Public data exported from the verified signed archive, Gemini records, Adaption run and device report |
| apps/workstation/public/world/*.webp, android-airplane.png and Meena-r4.dose | Two environment plates, four renderer captures, actual Android screenshot and exact demo bundle |
| apps/workstation/package.json and package-lock.json | Local fonts, icons and lazy ZIP reader |
| apps/workstation/frames.mjs, active-test.mjs, browser-test.mjs and evidence-test.mjs | Capture, keyboard and fallback checks, isolated staff journey and live evidence check |
| scripts/ui_fixture.py and scripts/test-web.ps1 | Temporary ASGI clinic and safe reuse of the running frontend on 8766 |
| scripts/film.py and artifacts/Dose-Rehearsal.mp4 | Refreshed 43-second captioned walkthrough with the three saved Tamil cues |
| README.md, docs/visual-reference.md, docs/verification.md, docs/providers.md and this file | Setup, reference analysis, feature audit and handoff |

Android source and APK remain unchanged. [APK](../artifacts/Dose-Rehearsal.apk) · [Signed Sarah bundle](../artifacts/Dose-Rehearsal-Sarah-r4.dose) · [Walkthrough](../artifacts/Dose-Rehearsal.mp4)

## Reproduce the checks

Run in the project root using PowerShell. Leave a responding server on 8766 in place. If stopped, run the launcher in a separate PowerShell window first.

```powershell
Set-Location -LiteralPath 'D:\Nishanth 2nd year projects\Vit Hack Med'
.\scripts\start.ps1
```

```powershell
Set-Location -LiteralPath 'D:\Nishanth 2nd year projects\Vit Hack Med'
.\.venv\Scripts\python.exe -m scripts.story_data
npm.cmd run build --prefix apps/workstation
.\.venv\Scripts\python.exe -m pytest -q server
node apps/workstation/active-test.mjs
.\scripts\test-web.ps1
node apps/workstation/evidence-test.mjs
```

The web tests use Edge and existing local content. The evidence check signs in to the local test account and signs out. It allows no provider jobs. To refresh the fallback images after geometry changes run `node apps/workstation/frames.mjs` and rebuild. The export requires the original demo issuer and the existing signed demo artifacts.

## Evidence

[Reference notes](visual-reference.md) · [16-feature audit](verification.md) · [Public test](../artifacts/active-journey.json) · [Staff test](../artifacts/browser-test.json) · [Live provider evidence](../artifacts/active-evidence.png) · [Offline replay](../artifacts/sarah-device.json)

| Screen | Capture |
|---|---|
| Opening | [Desktop](../artifacts/story-start.png) · [Mobile](../artifacts/story-start-sm.png) |
| Review | [Staff blockers](../artifacts/counter-draft.png) · [Clarified](../artifacts/story-clarified.png) |
| Rehearsal | [Choices](../artifacts/rehearsal-packs.png) · [Extra old pack](../artifacts/rehearsal-explanation.png) · [Corrected](../artifacts/rehearsal-corrected.png) |
| At home | [Web preview](../artifacts/story-end.png) · [Actual emulator](../artifacts/sarah-airplane.png) |

# Provider evidence and spending boundary

Verified 14 December 2026 on [the running counter](http://127.0.0.1:8766/). [Access observations](../artifacts/provider-access.json) distinguish credential presence, process settings and authentication. The availability flags indicate configuration only. The server was restored on 8766 after its original listener exited. No deliberate stop or replacement of a live listener was used in this pass.

- **ElevenLabs** accepted MCP OAuth and confirmed the free tier. The saved REST key also authenticated. Its first read returned HTTP 401 because the pasted value included the variable assignment. The launcher now removes a matching assignment in memory. The successful read came from the launcher. The latest start uses the corrected launcher. Cached speech needs no provider call. [Usage](../artifacts/elevenlabs-usage.json) was 570 credits with 9,430 remaining and zero overage. The stock voices Sarah and George each read the same fictional Tamil excerpt using eleven_v4. The user selected Sarah and approved all eight lines. [Clip evidence](../artifacts/tamil-preview.json) records generation IDs, text hashes, MP3 hashes and Edge playback durations. [Release evidence](../artifacts/sarah-release.json) binds the selection to revision 4. Audio by ElevenLabs, non-commercial fictional demonstration only.
- **Gemini** accepted the saved API key. The [two fresh results](../artifacts/gemini-pair.json) are from gemini-3.1-flash-lite. The first observation described lost focus on the symbol and corners and recommended refocusing. The second described sharp edges and recommended no retake. These are image-quality observations only.
- **Adaption** accepted the saved API key and returned the [training catalogue](../artifacts/adaption-catalogue.json). The operator confirmed authorised event credits and a hard ₹0 cash limit. No billing settings changed. The official AutoScientist API has no training estimate mode. The SDK recommended a single epoch of LoRA after raw ingestion of 240 synthetic rows. No previous runs were found before submission. [Job fe7860b9-7dee-4c18-b640-c67de67e2b46](../artifacts/adaption-run.json) requested one instruction iteration on Qwen/Qwen3.5-9B with 760 domain augmentation rows. The requested base was absent from the ten hosted inference entries when checked. The saved job succeeded after one iteration. Its provider win rate was 21.08%. Held-out exact field accuracy is unmeasured for that checkpoint. No adapted checkpoint has replaced the local extractor.

The read-only watcher checks this one run every two minutes for up to four hours, stops on a terminal result and attempts to save an available adapter privately. It cannot create or retry training. View the latest status in artifacts/adaption-run.json and the Evidence tab. [Technical label audit](../artifacts/label-audit.json) covers all 2,400 fields. Codex reviewed the synthetic scenarios and checked each source against independent literal rules. No human label or clinical review was asserted. The train CSV stayed unchanged. Evaluation uses separate scenarios and note templates. The former split is archived under ml/prior-split.

| Service | Implemented route and public terms | Required account check | Local path |
|---|---|---|---|
| Adaption | SDK 0.21.0, raw CSV upload, dataset status, one instruction-training iteration, idempotency key and run lookup. Current published minimum is 1,000 effective SFT rows for small eligible models. The 240-row training set needs 760 provider augmentations. Large models can have higher minima. | Verify event-credit authorization, balance, actual quoted cost including augmentation and a hard zero-cash cap. Select an eligible instruction model from the live catalogue. Verify serving eligibility separately. | Local keyword extractor with evidence spans and deterministic safety checks. |
| Gemini | Staff-only photo preparation, REST generateContent with gemini-3.1-flash-lite by default. Google lists India and a free standard input/output tier. Standard paid text/image input is listed at USD 0.25 per million tokens and output at USD 1.50. Free inputs and outputs may be used to improve products. | Use an eligible adult professional account and a verified free project without billing. Actual quota is project-specific. Google prohibits clinical practice and medical advice. This tool checks only the two staged images. | Local edge-variance check and staff inspection. |
| ElevenLabs | POST /v1/text-to-speech/{voice_id}, eleven_flash_v2_5 with Tamil language code ta. Public free plan lists 10,000 credits/month. Flash credit consumption depends on account terms. Free-plan audio requires attribution and non-commercial use. | Confirm stock voice rights, API access, remaining quota, data settings and event-use eligibility. No voice cloning. Output may be used for service improvement subject to account choices. | eSpeak NG engineering WAVs, or record/import a consenting speaker. |

- Adaption publishes its upload, training and checkpoint workflow, model-specific limits, credits guidance and legal pages. The operator confirmed the account's event credits and hard zero-cash cap. The provider accepted the job. Exact credit debit, checkpoint redistribution rights and retention remain unverified. [Adaption training and estimate limitations](https://docs.adaptionlabs.ai/tools/mcp/) The event brief's promotional amount is insufficient evidence of the account balance. [AutoScientist quickstart](https://docs.adaptionlabs.ai/autoscientist-quickstart/) · [Supported models](https://docs.adaptionlabs.ai/autoscientist/supported-models/) · [SDK options](https://docs.adaptionlabs.ai/autoscientist/running-autoscientist/) · [FAQ](https://docs.adaptionlabs.ai/resources/faq/) · [Terms](https://adaptionlabs.ai/terms-of-service) · [Privacy](https://adaptionlabs.ai/privacy-policy)
- Gemini accepts a compressed, re-encoded image without source metadata. The response must return the requested image ID, an allowed quality flag and short observation/retake strings. Returned text is displayed as evidence only. [Pricing](https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite) · [Regions](https://aistudio.google.com/docs/available-regions) · [Terms](https://aistudio.google.com/docs/terms) · [Structured output](https://aistudio.google.com/docs/structured-output)
- ElevenLabs sends only the confirmed fictional script with an authorized stock voice. A changed script must be explicitly allowed on the workstation. Cache identity includes clinic, script, voice, language and model. Clip provenance includes the script and audio hashes. Review each clip and preserve attribution wherever it is presented. Use the credit “Audio by ElevenLabs” for any such clip. The older engineering files use eSpeak NG. The revision 4 film uses Sarah. Commercial export is outside this demo. [Models](https://elevenlabs.io/docs/overview/models) · [Convert API](https://elevenlabs.io/docs/api-reference/text-to-speech/convert) · [Pricing](https://elevenlabs.io/pricing) · [Terms](https://elevenlabs.io/terms-of-use) · [Use policy](https://elevenlabs.io/use-policy)

## Operator configuration

The operator confirmed a zero-cash ceiling and disabled billing and top-ups for all three accounts. Read [the private launch check](../artifacts/provider-access.json) for actual backend presence and authentication. A successful Codex OAuth sign-in is separate from these keys. Start a new Codex session to load the installed plugin. [ElevenLabs installation guide](https://github.com/elevenlabs/plugin/blob/main/INSTALL.md)

Use the local prompt in a normal Windows PowerShell 5.1 or newer console. Enter skips a missing key. The prompt stores Windows user-bound DPAPI ciphertext in %LOCALAPPDATA%\DoseRehearsal. Existing process values take precedence. Pass -Replace GEMINI, -Replace ADAPTION or -Replace ELEVENLABS to replace one saved key. Avoid keys in source, screenshots, chat, logs and command history. The launcher sets variables only for its process tree. Leave off -ConfirmedZeroCash for offline use. The flag records an account decision and cannot impose a vendor-side cap.

```powershell
Set-Location -LiteralPath 'D:\Nishanth 2nd year projects\Vit Hack Med'
powershell.exe -NoProfile -File .\scripts\configure-providers.ps1
powershell.exe -NoProfile -File .\scripts\start.ps1 -ConfirmedZeroCash
```

Use another PowerShell window in this directory to check authenticated reads. The check attempts Gemini model metadata, Adaption models and run history, and ElevenLabs quota, models and stock availability. A key restricted to speech synthesis may need read access. No API response bodies, profile names or credentials go into the access report.

```powershell
powershell.exe -NoProfile -File .\scripts\provider-check.ps1
```

| Service | Process environment | Staff action |
|---|---|---|
| Gemini | GEMINI_API_KEY, optional GEMINI_MODEL, DOSE_GEMINI_ZERO_CASH=confirmed | Evidence → Check before / after |
| ElevenLabs | ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, DOSE_ELEVENLABS_ZERO_CASH=confirmed, optional DOSE_APPROVED_FICTIONAL_SCRIPT for one exact replacement | Voice → confirm script → Generate. Preview in Evidence, bind for review, listen and approve in Voice. |
| Adaption | ADAPTION_API_KEY, ADAPTION_MODEL, DOSE_LABELS_REVIEWED=confirmed, DOSE_ADAPTION_ZERO_CASH=confirmed | Review every synthetic row and freeze hashes, confirm training budget, then Evidence → Submit Adaption training. |

The counter worker accepts one job at a time. Network calls use 5 s connect and 20 s operation timeouts for HTTP, or 20 s SDK timeouts with SDK retries disabled. Gemini retries once only for a short numeric Retry-After of at most 3 s. Training checks ingestion up to 18 times. Queued jobs survive restart. Interrupted calls are flagged for reconciliation. Cancel prevents use of in-flight results and requests cancellation for a recorded Adaption run. A remote service can finish an already submitted request. Repeated identical requests return the existing job, including terminal failures. Check the provider dashboard before resubmission. A failed identical request may need operator reconciliation in the job store. Keep automatic top-up, card trials and billing disabled.

For a future run on a fresh dataset, the following commands request the staged photo pair and comparison samples after access and quota checks. The samples action requires a working REST key. They are independent. The original keys are never printed. An interrupted speech request leaves a pending marker until the operator reconciles the account.

```powershell
powershell.exe -NoProfile -File .\scripts\provider-check.ps1 samples -ConfirmedZeroCash
powershell.exe -NoProfile -File .\scripts\provider-check.ps1 gemini -ConfirmedZeroCash
```

### Listening and release

[Preview the wording and samples](http://127.0.0.1:8766/tamil-preview). Samples A and B use two distinct premade voices with the same Tamil question and excerpt. The sample script is derived from the pack question and the first two sentences of the guide. The adapter prefers eleven_v3, then eleven_flash_v2_5, subject to the account model catalogue reporting Tamil. The preview verifies both the audio checksum and exact script digest. Generation records model, voice ID, language and both hashes under .private/voice-review. Both samples and the eight selected-voice clips are cached. Do not spend credits regenerating them. The direct API script and the successful MCP generation path use separate authentication.

A fluent speaker should assess the pack, amount and time questions, correction, guide, help, success and reminder. Check the box with a circle against the old box with two stripes. Keep the singular whole tablet, evening and after food only in the clarified example. Do not fill in absent information. A rejected pair stays separate from consented recordings.

After explicit approval of a voice and all eight scripts, set DOSE_LISTENER_CHOICE to the approved A or B and DOSE_WORDING_SHA to the reviewed script digest. This draft has digest 97439a50ea71e334f456f158502aa115211013c95a5a1fe076bc1fbccf5242e2. Run the clips action only with confirmed quota.

```powershell
powershell.exe -NoProfile -File .\scripts\provider-check.ps1 clips -ConfirmedZeroCash
```

Import each reviewed PCM WAV through Voice, or record with speaker consent. Confirm the exact plan and final guide, then complete fluent review and pharmacist signing. Only an explicitly released, current, matching fictional revision can play in the public demo. The release command asks for the specific revision. Withdrawal or a successor invalidates that release. The APK reads the files from the signed plan.

```powershell
.\.venv\Scripts\python.exe -m scripts.tamil release
node apps/workstation/active-test.mjs
.\.venv\Scripts\python.exe -m scripts.film
```

### Photo and training evidence

[Local result](../artifacts/local-pair.json) flagged blur on the first image. The retake required manual review. The genuine pair is saved in artifacts/gemini-pair.json with source hashes and model. Verify detectedBlurThenClear and the written observations. A partial provider result is labelled incomplete. These checks never choose a pack or change a plan.

The Adaption catalogue probe also reads existing run history. Before a submission verify eligible model, augmentation cost and reviewed labels. The worker checks for an existing run for its dataset before creation. Uncertain submissions block a retry. The job ledger and hosted comparison are private until redacted. Use the same Windows session to load keys with the provider environment script before running the evaluation CLI.

For a successful run, set ADAPTION_RUN_ID from the staff evidence and ADAPTION_CHECKPOINT_ID to an authorized, served checkpoint identifier. Confirm both the base and checkpoint are available for Chat Completions. The optional comparison requires DOSE_COMPARE_120_REQUESTS=confirmed after the account budget check. The CLI writes successfully validated data into the private workspace. The counter displays the matching draft and the evaluation summary. If the selected checkpoint cannot be served, this route remains pending. No claim of local checkpoint inference, RAM use or speed is made.

```powershell
. .\scripts\provider-env.ps1
.\.venv\Scripts\python.exe -m ml.inference status
.\.venv\Scripts\python.exe -m ml.inference draft
.\.venv\Scripts\python.exe -m ml.inference compare
```

## Dataset

The generator in ml/dataset.py authored 300 template-derived English and Tanglish rows with deterministic labels, including omissions, conflicting periods, half units, pack confusion and stop language. Human reviewers to date: none recorded. Thirty distinct field combinations each have ten paraphrases. All variants of one combination stay together across languages. Twenty-four combinations train and six are held out, including an evening plan with no quantity or unit. All 300 texts are distinct. Vocabulary recurs across groups. These are controlled software tests with limited linguistic breadth. The held-out split has 60 rows. The local keyword baseline matched 480/480 fields, guessed 0/160 absent fields and missed 0/40 marked ambiguities. The base and adapted columns are pending. Hashes and counts are frozen in ml/evaluation.json. The tests re-evaluate the baseline. Regenerating via `python -m ml.dataset` replaces the frozen files, so retain the exact dataset used by each authorized run. Training uses only train.csv. The hosted evaluator records returned field predictions and derives supporting spans from the supplied text. Its uncertainty checks are conservative and a pharmacist must resolve every unsupported value.

Estimated incremental prototype cash spend ₹0. Actual sponsor and infrastructure cash spend during this build ₹0. Future SaaS operating cost is unestimated. It depends on hosting, storage, staffed review, legal and licensing work, support, security, usage and the authorized provider plans.

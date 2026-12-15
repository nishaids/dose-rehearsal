# DOSE REHEARSAL 4.0 — CRITICAL-FIRST ENGINEERING, UNIQUE INNOVATION AND COMPETITIVE EXCELLENCE MASTER DIRECTIVE

## 1. PRIMARY MISSION

Act as a world-class multidisciplinary engineering team consisting of:

- Principal AI and ML architect
- Senior healthcare software architect
- Clinical safety engineer
- Cybersecurity and cryptography engineer
- Senior Android developer
- Senior full-stack engineer
- Accessibility specialist
- Performance optimization engineer
- Healthcare product strategist
- Adversarial quality assurance engineer
- International hackathon judge

Project: Dose Rehearsal

Team: Tech Phantoms

Repository:
https://github.com/nishaids/dose-rehearsal

Development branch:
development/dose-2-safety

Problem statement:
Care for patients who cannot read or have limited health literacy.

Your mission is to transform the existing application into a complete, highly differentiated, optimized and demonstrable medication comprehension platform by resolving all critical, mandatory and very-high-impact limitations.

This is a critical-first implementation directive.

Do not spend the available execution budget implementing low-impact features, unnecessary infrastructure or decorative enhancements while essential product capabilities remain incomplete.

Your objective is a coherent, working, evidence-backed engineering release candidate with meaningful competitive advantages against all eight benchmark products.

Do not claim that it is clinically approved or universally superior without supporting evidence.

---

## 2. RECOVER THE LATEST PROJECT STATE

Before editing anything, read:

- AGENTS.md
- docs/transformation/MASTER_BUILD_DIRECTIVE_V3.md
- docs/transformation/MASTER_PROMPT.md
- docs/transformation/PROGRESS_AUDIT.md
- docs/transformation/LIMITATIONS_REGISTER.md
- docs/transformation/PROGRESS_TRACKER.md
- docs/transformation/HANDOVER.md
- docs/transformation/NEXT_TASKS.md
- docs/transformation/CURRENT_STATE.md
- docs/transformation/BLOCKERS.md
- docs/transformation/RISK_REGISTER.md
- docs/transformation/TEST_RESULTS.md
- docs/transformation/progress.json

Inspect Git status, recent commits, staged changes, unstaged changes and untracked files.

The previous reported baseline was:

- 162 tracked records.
- 147 unfinished records.
- 49 remaining P0 records.
- 60 remaining P1 records.
- 232 passing backend tests.
- 27 passing Android JVM tests.
- 16 passing browser test groups.
- Local commits 2b26dd0, 40ce029 and 866f69d.

Freebuff subsequently worked on CRIT-014 and CRIT-027, including clock changes, alarm cancellation, reboot persistence and the automated Android clock journey.

These figures are historical checkpoints.

Determine the actual latest state and do not revert newer valid changes.

Preserve all existing working functionality.

Save this directive as:

`docs/transformation/CRITICAL_BUILD_DIRECTIVE_V4.md`

Retain the original 120-limitations register and previous master directives.

---

## 3. CRITICAL SCOPE FILTER

Classify every remaining limitation into:

### MUST COMPLETE

- Every unresolved P0 clinical safety or security issue.
- Every dependency required for the core end-to-end workflow.
- Every critical feature necessary for competitive differentiation.
- Every defect that could cause incorrect medication instructions, unsafe release, data corruption or patient misidentification.

### VERY HIGH PRIORITY

- Essential P1 functionality.
- Actual prescription processing.
- Multiple medication transitions.
- Physical medication verification.
- Adaptive comprehension.
- Offline reliability.
- Multilingual accessibility.
- Professional workflow completeness.
- Critical performance improvements.

### DEFER

Defer nonessential P2 and P3 features that do not materially improve the core product, safety or competitive differentiation.

Do not delete deferred requirements or mark them complete.

Create:

`docs/transformation/CRITICAL_RELEASE_SCOPE.md`

For every selected limitation, record its original ID, priority, dependencies, acceptance criteria and required evidence.

Do not invent new IDs for existing requirements.

Continue automatically through the entire critical release scope.

---

# PART A — COMPLETE THE INTERRUPTED SAFETY WORK

## 4. FINISH CRIT-014 AND CRIT-027

Inspect the latest Freebuff changes before starting new implementation.

Review:

- Android clock guard.
- Reminder reconciliation.
- Persistent safety hold.
- Reboot behavior.
- Device-relative clock testing.
- SharedPreferences parsing.
- `scripts/clock_journey.py`.
- Latest emulator logs.

Determine whether the existing test process completed or remains active.

Do not run conflicting emulator journeys.

Complete verification of:

- Backward clock changes.
- Unexpected forward jumps.
- Alarm cancellation.
- Visible safety-hold indication.
- Hold persistence after application restart.
- Hold persistence after emulator reboot.
- Authorized staff recovery.
- Invalid schedule dates.
- Timezone changes.
- Duplicate reminder prevention.

Ensure approved medication guidance remains appropriately accessible even when reminder scheduling is suspended.

Do not automatically advise patients to discontinue essential medication because of an incorrect device clock.

Restore the disposable emulator's original clock settings after testing.

Never modify the host computer clock.

If repeated attempts cannot complete verification, document the precise blocker, preserve the current implementation and continue the next independent critical task.

Then resume CRIT-008 or the actual highest-priority eligible record in the latest tracker.

---

# PART B — CLINICAL SAFETY FOUNDATION

## 5. BUILD A COMPLETE CLINICAL SAFETY ENGINE

Complete every critical limitation involving:

- Wrong-patient identification.
- Wrong-medication identification.
- Incorrect strength.
- Incorrect quantity.
- Incorrect formulation.
- Incorrect concentration.
- Incorrect administration route.
- Missing medication instructions.
- Contradictory prescription instructions.
- Ambiguous timing.
- Incorrect treatment duration.
- Unsupported units.
- Unverified professional approval.
- Unauthorized medication changes.
- Stale treatment instructions.
- Discontinued medication remaining active.
- Incorrect medication replacement.
- Stale audio associated with a changed prescription.

Require explicit, professionally verified values for clinically significant instructions.

Every approved medication record must support:

- Medication identity.
- Active ingredient.
- Brand where applicable.
- Strength.
- Formulation.
- Route.
- Dose quantity.
- Unit.
- Schedule.
- Applicable food instructions.
- Applicable start and end dates.
- Source evidence.
- Approval metadata.
- Revision.

Use precise numeric representations and validated units.

Never allow an AI model to independently prescribe, recommend a new quantity or modify treatment.

For drug interactions, allergies, duplicate therapeutic ingredients and other clinical decision-support checks, use appropriate authoritative references and qualified professional review.

If such references are unavailable, explicitly report that the corresponding check could not be performed.

Do not falsely claim comprehensive clinical safety.

### Mandatory acceptance criteria

- Unsupported critical instructions cannot silently become approved.
- Missing quantities prevent release.
- Conflicting instructions require reconciliation.
- Incorrect medication identity prevents release.
- Quarantined products prevent release.
- Clinically relevant edits invalidate affected approvals.
- Unauthorized professional accounts cannot approve or issue plans.
- AI cannot approve its own output.

---

# PART C — FLAGSHIP UNIQUE FEATURE 1

## 6. BUILD THE MEDICATION TRANSITION GRAPH

The existing single-medication scenario is not sufficient for competitive excellence.

Build a generalized multi-medication transition model.

Represent:

- Newly started medications.
- Continuing medications.
- Discontinued medications.
- Replacement medications.
- Changed quantities.
- Changed strengths.
- Changed formulations.
- Changed administration times.
- Changed food instructions.
- Changed treatment durations.
- Unresolved medication identities.

Support multiple medications within one verified treatment plan.

Implement commonly required, professionally confirmed schedules, including:

- Once daily.
- Multiple times daily.
- Morning and evening.
- Explicit administration times.
- Applicable start and end dates.
- Applicable recurrence patterns.

Provide extensible models for fractional doses, liquids, conditional instructions and other formulations.

Keep complex and high-risk administration workflows disabled until their necessary clinical validation exists.

### Medication transition interface

The pharmacist must clearly see:

- Previous treatment.
- Current treatment.
- Exactly what changed.
- Which medication was discontinued.
- Which medication remains unchanged.
- Which medication was replaced.
- Which instruction requires clarification.
- Which identity requires verification.

The patient should receive an accessible explanation of the verified changes.

### Competitive advantage

Do not merely display a medication list.

Create a structured comparison between previous and current treatment plans that directly generates patient comprehension exercises and approved guidance.

This must become a central product capability.

---

# PART D — FLAGSHIP UNIQUE FEATURE 2

## 7. BUILD THE VERIFIED PACK IDENTITY ENGINE

Replace dependence on fixed fictional medicine cartons.

Implement actual medication-package upload and photography workflows using synthetic or authorized demonstration products during development.

Support:

- Front and back package photographs.
- Medication identity.
- Brand.
- Active ingredient.
- Strength.
- Formulation.
- Route.
- Concentration where applicable.
- Barcode or compatible product identifiers.
- Batch and expiry where applicable.
- Verification status.
- Verification timestamp.
- Professional verifier.
- Product reference source.
- Look-alike warnings.
- Quarantine status.

Build image-quality checks for:

- Blur.
- Glare.
- Poor lighting.
- Obstruction.
- Rotation.
- Damaged packaging.
- Unreadable labels.

Use AI and computer vision only to assist with candidate recognition and photo quality.

Never authorize medication identity solely from an AI image match.

Where an authoritative product reference is unavailable, require qualified professional verification and retain the corresponding external blocker.

Do not independently identify loose tablets from appearance.

### Required patient experience

Show the professionally verified physical package associated with the approved medication instruction.

Use optional symbols, shapes and colors as supplementary accessibility cues.

Do not rely on color or a symbol alone to identify a medicine.

### Critical tests

- Same brand, different strength.
- Same ingredient, different formulation.
- Similar packaging.
- Incorrect barcode.
- Unreadable label.
- Missing package.
- Obsolete package photograph.
- Replaced medication.
- Quarantined product.
- Incorrect patient association.

### Competitive advantage

Connect actual physical medication identity, approved instructions and interactive rehearsal within one verified workflow.

---

# PART E — FLAGSHIP UNIQUE FEATURE 3

## 8. BUILD EVIDENCE-LOCKED AI PRESCRIPTION INTELLIGENCE

Replace fixture-only OCR with a secure, working prescription document-processing pipeline.

Support authorized uploads of:

- Images.
- Scanned prescription documents.
- PDFs.
- Printed medication instructions.
- Synthetic discharge summaries.

Implement:

- Secure file validation.
- Document preprocessing.
- OCR.
- Multiline extraction.
- Document-layout analysis.
- Structured candidate extraction.
- Evidence alignment.
- Missing-field detection.
- Contradiction detection.
- Uncertainty handling.
- Professional correction.

Use a hybrid architecture:

Document → OCR → Semantic extraction → Evidence alignment → Deterministic validation → Clinical reconciliation → Professional approval.

Retain the existing deterministic extractor as a baseline and fallback.

For every clinically significant extracted field, show:

- Original source.
- Supporting quote or document region.
- Extracted candidate value.
- Extraction method.
- Model or parser version.
- Uncertainty status.
- Professional verification status.

Never allow unsupported model-generated fields to silently enter an approved plan.

Treat uploaded documents as untrusted content.

Prevent document prompt injection from controlling tools, system instructions, clinical approval or privileged operations.

### AI model evaluation

Investigate the existing Adaption checkpoint and its availability.

Compare:

1. Existing deterministic baseline.
2. Base model.
3. Adapted model, if available.
4. Hybrid extraction approach.

Use the same independent frozen evaluation dataset.

Measure:

- Field-level exact match.
- Critical-field extraction errors.
- Unsupported-value acceptance.
- Ambiguity detection.
- Evidence alignment.
- Abstention behavior.
- OCR error rates.
- Inference latency.
- Language variation performance.

Do not treat the previously reported 21.08% provider win rate as prescription extraction accuracy.

Do not activate a model that has not demonstrated appropriate safety and performance.

If a checkpoint is unavailable, implement and verify the provider adapter and continue with the safest working extraction method.

Do not spend the entire implementation budget waiting for an external AI service.

---

# PART F — FLAGSHIP UNIQUE FEATURE 4

## 9. BUILD THE ADAPTIVE WORD-FREE TEACH-BACK ENGINE

This is the central differentiation of Dose Rehearsal.

Most medication applications communicate or remind.

Dose Rehearsal must verify whether the patient has understood the approved medication transition.

Create practical, accessible exercises that dynamically assess relevant instructions.

Support:

- Selecting the correct medication.
- Distinguishing current and discontinued medications.
- Recognizing replacement medications.
- Selecting the correct quantity.
- Distinguishing medication strength where appropriate.
- Understanding administration timing.
- Understanding applicable food instructions.
- Understanding applicable treatment duration.

Generate exercises from the verified Medication Transition Graph.

Do not use the same hardcoded Meena scenario for every exercise.

### Adaptive correction

Detect:

- Wrong medication.
- Discontinued medication selected.
- Both old and replacement medications selected.
- Wrong quantity.
- Wrong strength.
- Wrong timing.
- Wrong food instruction.
- Wrong duration.
- Uncertain response.
- Assistance required.

After a misunderstanding:

1. Identify the specific error.
2. Replay the corresponding professionally approved explanation.
3. Present a different exercise evaluating the same concept.
4. Vary the answer positions.
5. Record assistance and retry behavior.
6. Escalate persistent misunderstandings to a professional.

### Reduce guessing

Implement controlled variation in:

- Answer positions.
- Question presentation.
- Relevant visual sequences.
- Approved audio prompts.
- Scenario order.

Do not confuse a lucky answer with demonstrated comprehension.

### Patient dignity

Avoid punitive scores and childish interfaces.

Never withhold access to necessary approved medication instructions because a patient fails an exercise.

Maintain separate metrics for comprehension, self-reported adherence and clinically verified outcomes.

### Competitive advantage

The platform must identify exactly what the patient misunderstood and support targeted correction rather than simply display information or record a generic confirmation.

---

# PART G — FLAGSHIP UNIQUE FEATURE 5

## 10. BUILD VERIFIED MULTILINGUAL AND ACCESSIBLE GUIDANCE

Prioritize Tamil and English as working reference languages.

Implement an extensible framework for additional professionally reviewed languages.

Support:

- Approved medication narration.
- Regional-language playback.
- Repeat.
- Pause.
- Adjustable playback speed.
- Enlarged visuals.
- High contrast.
- Accessible controls.
- Large touch targets.
- Screen-reader support.
- Reduced motion.
- Alternative visual instructions.
- Caregiver assistance.
- No-smartphone printable instructions.

Ensure the language assets correspond exactly to the approved medication-plan revision.

Any relevant clinical change must invalidate affected narration and require re-review.

Verify actual supported language content.

Do not claim support for dozens of languages merely because a translation API exists.

Use appropriately licensed or consented recordings.

Maintain local audio playback without continuous internet.

### Important distinction

The patient interface must not resemble a children's educational game.

Create a dignified, professional, minimal-reading medical experience suitable for adults.

---

# PART H — FLAGSHIP UNIQUE FEATURE 6

## 11. BUILD SECURE OFFLINE CONTINUITY

Complete the existing signed medication-plan architecture.

Support:

- Professionally approved plan issuance.
- Cryptographic signatures.
- Recipient identity.
- Patient binding.
- Clinic binding.
- Device binding.
- Verified medication imagery.
- Approved audio.
- Revision numbers.
- Integrity verification.
- Transactional installation.
- Replay protection.
- Stale-revision rejection.
- Failed-import recovery.
- Offline playback.
- Secure local storage.

The patient must retain appropriate access to installed approved guidance without continuous internet access.

### Safe updates and withdrawals

Implement:

- Authenticated revision delivery.
- Manual signed transfer fallback.
- Update acknowledgment.
- Installation receipts.
- Stale-state visibility.
- Withdrawal delivery.
- Withdrawal acknowledgment.
- Retry behavior.
- Unreachable-patient escalation.
- Reminder reconciliation.

Distinguish clearly between:

- Created.
- Pending.
- Sent.
- Delivered.
- Installed.
- Acknowledged.
- Failed.
- Stale.
- Unreachable.

Do not display an offline queued event as successfully delivered.

A fully disconnected phone cannot receive an immediate remote update.

Implement human follow-up for urgent changes.

Never claim that cryptographic signatures alone solve disconnected medication withdrawal.

Never automatically instruct patients to discontinue essential medication merely because connectivity is unavailable.

---

# PART I — FLAGSHIP UNIQUE FEATURE 7

## 12. BUILD CLOSED-LOOP PHARMACIST INTERVENTION

Complete the existing signed patient-return and follow-up capabilities.

The pharmacy must be able to determine:

- Whether an authorized patient device installed the intended revision.
- Whether the patient completed a rehearsal.
- Which instruction was misunderstood.
- Whether the patient needed assistance.
- Whether the patient corrected the misunderstanding.
- Whether a previous medication was incorrectly selected.
- Whether the result belongs to a superseded revision.
- Whether further professional assistance is required.

Implement:

- Authenticated result envelopes.
- Device-signature verification.
- Replay prevention.
- Revision-aware reporting.
- Assistance categorization.
- Pharmacist follow-up queue.
- Escalation recording.
- Additional rehearsal requests.
- Acknowledgment.
- Review closure.
- Audit history.

Do not count superseded results as current-plan comprehension.

Do not falsely mark a patient as contacted merely because staff created a local follow-up record.

Provide meaningful workflows for:

- Medicine looks different.
- Medicine is missing.
- Patient does not understand.
- Patient cannot use the application independently.
- Patient reports a potential medication error.

For clinical concerns, use professionally approved assistance instructions and appropriate human escalation.

Do not build an autonomous medical-advice chatbot.

---

# PART J — CRITICAL IDENTITY, AUTHORIZATION AND CYBERSECURITY

## 13. COMPLETE ALL CRITICAL SECURITY CONTROLS

Inspect and verify the existing implementations for:

- CRIT-001.
- CRIT-002.
- CRIT-003.
- CRIT-004.
- CRIT-005.
- CRIT-006.
- LIM-081.
- LIM-083.
- LIM-085.
- LIM-086.
- LIM-091.
- LIM-092.
- LIM-093.
- LIM-094.

Follow the canonical limitation register for their exact current requirements and statuses.

Complete necessary controls for:

- Patient identity.
- Two-identifier release.
- Duplicate patient resolution.
- Patient context switching.
- Frozen handoff snapshots.
- Staff roster.
- Professional credential status.
- Credential expiry.
- Professional role authorization.
- Separation of duties.
- Reviewer self-approval prevention.
- Secure staff sessions.
- Session revocation.
- Tenant isolation.
- Object-level authorization.
- Signing-key protection.
- Key rotation and revocation.
- Device enrollment.
- Device authentication.
- Per-device PIN.
- Persistent lockout.
- Authorized recovery.
- Secure sensitive-data storage.
- Protected patient identifiers.
- Signed plan integrity.
- Signed result integrity.
- Audit-log integrity.
- Consent.
- Retention.
- Secure exports.
- Backup and restore.

Use established cryptographic libraries and protocols.

Never invent custom cryptographic algorithms.

### Adversarial verification

Test:

- Direct signed-download bypass.
- Wrong patient.
- Wrong device.
- Wrong clinic.
- Wrong medication.
- Unauthorized staff.
- Suspended credentials.
- Expired credentials.
- Stale browser state.
- Concurrent approval.
- Replay attempts.
- Modified signed content.
- Modified media.
- Forged results.
- Malicious files.
- Authorization bypass.
- Sensitive information leakage.
- PIN reset bypass.
- Stolen staff sessions.

Prevent frontend manipulation from bypassing backend safety gates.

Independent penetration testing and independent cryptographic review remain separate external requirements.

---

# PART K — ANDROID RELIABILITY

## 14. COMPLETE ALL ESSENTIAL MOBILE JOURNEYS

Use the existing disposable DoseV3 emulator and appropriate test environments.

Complete:

1. Device enrollment.
2. Secure key generation.
3. Key persistence.
4. PIN enrollment.
5. Persistent lockout.
6. Authorized recovery.
7. Signed plan installation.
8. Wrong-patient import rejection.
9. Offline guidance.
10. Actual rehearsal.
11. Corrective retry.
12. Signed result return.
13. Revision replacement.
14. Withdrawal installation.
15. Reminder reconciliation.
16. Reboot recovery.
17. Process-death recovery.
18. Clock-change detection.
19. Timezone-change handling.
20. Corrupted-file recovery.

Preserve essential operation on supported low-resource devices.

If physical-device verification is unavailable, record the remaining hardware tests and continue independent work.

Do not represent emulator audio playback as independently verified audible pronunciation or physical-device reliability.

---

# PART L — DEFEAT COMPETITIVE GAPS WITH MEASURABLE ADVANTAGES

## 15. BENCHMARK ALL EIGHT COMPETITORS

Research current publicly documented capabilities using reliable sources.

Compare the intended Dose Rehearsal workflow against:

### 1. PictureRx

Target advantages:

- Interactive medication-transition rehearsal.
- Actual physical package verification.
- Specific misunderstanding detection.
- Adaptive corrective exercises.
- Version-controlled regional-language audio.
- Offline continuity.
- Authenticated pharmacist feedback.

### 2. Duke PillBox

Target advantages:

- Explicit discontinued-medication verification.
- Previous-versus-current Medication Transition Graph.
- Evidence-bound prescription extraction.
- Verified medication identity.
- Signed offline guidance.
- Revision-aware follow-up.

### 3. MayaMD / MayaRED

Target advantages:

- Practical word-free medication exercises.
- Medication-selection comprehension testing.
- Deterministic clinical safety boundaries.
- Professional approval.
- Offline visual and audio continuity.
- Specific medication-error correction.

### 4. FDB Meducation

Target advantages:

- Interactive multilingual comprehension.
- Adaptation to individual misunderstandings.
- Reviewed audio bound to a specific medication revision.
- Offline operation.
- Closed-loop pharmacist intervention.

### 5. Smart About Medications

Target advantages:

- Low-literacy-first experience.
- Explicit medication-transition verification.
- Physical product linking.
- Reduced cognitive burden.
- Misunderstanding-specific correction.
- Authenticated professional follow-up.

### 6. Medisafe

Target advantages:

- Verification of understanding rather than relying on reminders alone.
- Professionally approved instructions.
- Medication-transition rehearsal.
- Verified physical identity.
- Cryptographically protected medication updates.

### 7. MyTherapy

Target advantages:

- Minimal-reading workflows.
- Practical comprehension exercises.
- Evidence-linked professional instructions.
- Accessible reviewed audio.
- Safe medication-transition guidance.

### 8. ScripTalk

Target advantages:

- Software-first physical-to-digital identification for supported packages.
- Supplementary barcode and visual verification.
- Accessible medication guidance.
- Interactive treatment-change comprehension.
- Integrated pharmacist follow-up.

These are proposed differentiation objectives, not established claims that competitors lack these capabilities.

Do not fabricate competitor weaknesses.

## 16. COMPETITIVE ACCEPTANCE TESTS

Build matched fictional benchmark scenarios covering:

- Two visually similar medicines.
- Discontinued medication.
- Replacement medication.
- Multiple simultaneous medication changes.
- Missing quantity.
- Contradictory prescription.
- Incorrect strength.
- Low-literacy independent use.
- Patient without continuous internet.
- Stale prescription.
- Incorrect patient identity.
- Need for professional assistance.

Measure:

- Number of supported critical workflows.
- Number of actionable misunderstanding categories.
- Independent task completion.
- Medication selection accuracy.
- Correction success.
- Accessibility.
- Offline capabilities.
- Workflow complexity.
- Pharmacy setup time.
- Performance.
- Evidence integrity.

Compare competitors only where equivalent evidence or hands-on tests are available.

Record unavailable comparisons as unknown.

Do not force an artificial 100/100 score.

The competitive objective is defensible superiority in the defined medication-transition comprehension use case.

---

# PART M — INTEGRATED PRODUCT COMPLETENESS

## 17. COMPLETE THE ENTIRE PHARMACY WORKFLOW

The workstation must provide a working end-to-end flow:

Patient selection → Prescription upload → AI extraction → Source evidence → Ambiguity detection → Clarification → Medication verification → Medication Transition Graph → Language review → Professional approval → Two-identifier release → Signed plan → Device handoff → Rehearsal results → Follow-up.

Complete missing essential screens.

Do not leave critical functionality accessible only through manually invoked API endpoints.

Provide clear error messages and recovery paths.

Ensure:

- Loading states.
- Failure states.
- Empty states.
- Authorization states.
- Confirmation dialogs for sensitive operations.
- Validation messages.
- Version-conflict handling.
- Accessibility.
- Responsive layouts.

All essential screens must connect to actual backend functionality.

No fake dashboards.

No simulated success responses presented as real operations.

## 18. COMPLETE THE ENTIRE PATIENT WORKFLOW

Provide:

- Accessible onboarding.
- Secure installation.
- Reviewed language selection.
- Verified medication identification.
- Medication-change explanation.
- Interactive rehearsal.
- Specific correction.
- Approved offline guide.
- Reminder preferences.
- Assistance.
- Secure update installation.
- Authenticated follow-up.

Preserve operation without unnecessary complexity.

---

# PART N — HIGH-QUALITY PERFORMANCE AND UI

## 19. PREMIUM UI TRANSFORMATION

Preserve the existing seven-chapter cinematic website.

Improve its visual quality without diverting resources from critical clinical functionality.

Use:

- Photorealistic medication assets.
- Cinematic pharmacy environments.
- Professional editorial typography.
- Deep petroleum green.
- Warm ivory.
- Muted copper.
- Natural lighting.
- Restrained animations.
- Smooth transitions.
- Responsive layouts.

Eliminate:

- Cartoon medicine packages.
- Oversized artificial phones.
- Meaningless donut charts.
- Fake statistics.
- AI-slop visual elements.
- Excessive glassmorphism.
- Generic gradient cards.
- Text overlap.
- Horizontal overflow.
- Unnecessary animations.

Keep the three interfaces distinct:

1. Public website: Premium cinematic storytelling.
2. Pharmacist workstation: Professional clinical software.
3. Patient application: Simple, accessible and dignified.

## 20. PERFORMANCE OPTIMIZATION

Profile before optimizing.

Measure:

- Web loading time.
- JavaScript bundle size.
- Main-thread blocking.
- API latency.
- Database queries.
- Android startup.
- Audio startup.
- Offline import.
- Memory.
- CPU.
- GPU.
- OCR.
- AI inference.
- Synchronization.

Investigate the previously reported approximately 515 kB Scene chunk.

Keep WebGL and large visual assets isolated from essential clinical workflows.

Implement appropriate:

- Code splitting.
- Lazy loading.
- Asset compression.
- Responsive images.
- Static fallback.
- Reduced-motion support.
- Adaptive rendering.
- Database indexes.
- Pagination.
- Bounded background jobs.
- Caching.
- Resource limits.

Proposed targets:

- LCP at or below 2.5 seconds under defined representative conditions.
- INP at or below 200 ms.
- CLS at or below 0.1.
- Essential local API p95 below 300 ms under a defined workload.
- Cached audio startup below 500 ms on supported reference devices.

Treat these as targets, not achieved results.

Record actual measurements.

Never weaken clinical correctness, security or accessibility for speed.

---

# PART O — TESTING AND COMPLETE ENGINEERING VERIFICATION

## 21. MANDATORY CRITICAL TEST SUITE

Run appropriate:

- Backend tests.
- API contract tests.
- Android JVM tests.
- Android emulator journeys.
- Browser end-to-end tests.
- Authorization tests.
- Clinical safety regression tests.
- Security tests.
- Medication-transition tests.
- OCR tests.
- AI evaluation tests.
- Offline import tests.
- Synchronization tests.
- Database migration tests.
- Performance tests.
- Accessibility tests.
- Backup restoration tests.

Use targeted tests during development.

Run full regression suites after meaningful integration checkpoints.

A feature does not count as complete merely because:

- Code exists.
- An endpoint exists.
- A UI compiles.
- A test was written.
- Documentation was generated.

Require implementation, executed acceptance tests, actual evidence and documented residual risks.

Fix regressions before declaring the associated feature verified.

## 22. COMPLETE END-TO-END DEMONSTRATION

Build one polished synthetic multi-medication discharge scenario containing:

- One continuing medication.
- One discontinued medication.
- One replacement medication.
- One changed medication instruction.
- One ambiguous prescription detail.
- One medication-package verification issue.

Demonstrate:

1. Premium cinematic project entry.
2. Secure pharmacist sign-in.
3. Verified patient identity.
4. Actual synthetic prescription upload.
5. AI-assisted extraction.
6. Source evidence.
7. Ambiguity blocking.
8. Professional clarification.
9. Physical package verification.
10. Medication Transition Graph.
11. Reviewed Tamil guidance.
12. Professional approval.
13. Signed plan issuance.
14. Patient-device installation.
15. Word-free adaptive rehearsal.
16. Discontinued-medication selection error.
17. Specific corrective explanation.
18. Varied successful retry.
19. Offline guidance.
20. Prescription update.
21. Withdrawal acknowledgment.
22. Authenticated patient results.
23. Professional follow-up.

This demonstration must exercise actual integrated functionality.

Do not merely show screenshots or animations pretending to perform these operations.

Produce a concise 90-second judge walkthrough and a complete technical walkthrough.

---

# PART P — OPTIMIZED EXECUTION STRATEGY

## 23. AVOID WASTING CODING AGENT CREDITS

Do not repeatedly implement disconnected partial features.

Group overlapping requirements into coherent modules.

Complete the data model, core logic, required interface, security controls and relevant tests together.

Follow this dependency order:

### Wave 1 — Critical safety

- Finish interrupted Android clock verification.
- Complete remaining critical authorization controls.
- Resolve wrong-patient and wrong-medication risks.
- Protect professional approval and signed issuance.
- Complete clinical safety validation rules.

### Wave 2 — Core differentiated product

- Generalized multi-medication architecture.
- Medication Transition Graph.
- Verified Pack Identity Engine.
- Actual prescription upload and evidence extraction.
- Adaptive word-free teach-back.

### Wave 3 — Continuity and accessibility

- Reviewed multilingual guidance.
- Offline installation and playback.
- Medication updates and withdrawal.
- Authenticated patient returns.
- Closed-loop professional follow-up.

### Wave 4 — Complete product

- Essential workstation interfaces.
- Essential patient workflows.
- End-to-end integration.
- Performance optimization.
- Premium cinematic visual refinement.

### Wave 5 — Competitive and adversarial review

- Benchmark all eight competitors.
- Fill remaining relevant critical competitive gaps.
- Test the full integrated workflow.
- Fix discovered defects.
- Verify the critical release scope.
- Produce final engineering evidence.

Do not let one blocked task consume the entire session.

After a bounded number of targeted diagnostic attempts, document a reproducible blocker and continue another independent task.

Do not mark the blocked task complete.

---

# PART Q — PERSISTENT TRACKING AND HANDOVER

## 24. CONTINUOUS CHECKPOINTS

Maintain:

- CRITICAL_BUILD_DIRECTIVE_V4.md.
- CRITICAL_RELEASE_SCOPE.md.
- LIMITATIONS_REGISTER.md.
- PROGRESS_TRACKER.md.
- PROGRESS_AUDIT.md.
- HANDOVER.md.
- NEXT_TASKS.md.
- TEST_RESULTS.md.
- BLOCKERS.md.
- RISK_REGISTER.md.
- CURRENT_STATE.md.
- progress.json.

After every meaningful implementation checkpoint:

- Record affected limitation IDs.
- Record completed work.
- Record modified files.
- Record actual test results.
- Record residual risks.
- Update current status.
- Update the exact next action.
- Create a safe local Git checkpoint where authorized.

Maintain separate progress measurements for:

- Original 120 limitations.
- All additional tracked records.
- Critical release scope.
- Automated engineering verification.
- End-to-end verification.
- External validation.

Do not inflate completion percentages.

Keep deferred noncritical requirements visible.

Do not wait until the agent session ends to update HANDOVER.md.

---

# PART R — NON-NEGOTIABLE EXTERNAL VALIDATION GATES

## 25. PRESERVE GENUINE EXTERNAL REQUIREMENTS

The following cannot legitimately be completed through coding alone:

- Independent pharmacist approval.
- Real professional credential verification.
- Clinical patient studies.
- Independent language validation.
- Physical-device validation.
- Independent penetration testing.
- Independent cryptographic assessment.
- Regulatory assessment.
- Appropriate commercial licensing.
- Authorized clinical reference datasets.

Implement all safely achievable supporting software.

Document what remains unavailable.

Do not block unrelated engineering work.

Do not claim clinical production readiness.

Keep the application restricted to fictional demonstrations or appropriately authorized supervised use until the required external release gates are genuinely satisfied.

Do not incur unauthorized financial expenses.

Do not expose credentials, private signing keys or real patient information.

Do not deploy externally without authorization.

Do not interfere with the live port 8766 application.

---

# PART S — FINAL CRITICAL RELEASE ACCEPTANCE

## 26. DEFINITION OF DONE

The critical engineering release candidate is complete only when:

- All applicable independently executable P0 tasks are resolved and tested.
- All selected essential P1 tasks are implemented and tested.
- The multi-medication transition workflow functions end to end.
- Physical medication verification functions.
- Actual prescription upload functions.
- Evidence-bound extraction functions.
- Ambiguity blocking functions.
- Professional approval functions.
- Wrong-patient prevention functions.
- Adaptive patient rehearsal functions.
- Specific corrective feedback functions.
- Reviewed offline audio functions.
- Signed medication-plan installation functions.
- Update and withdrawal workflows function within documented connectivity limitations.
- Authenticated patient returns function.
- Professional intervention functions.
- Essential interfaces are usable.
- Critical security tests pass.
- Relevant regression tests pass.
- Performance has been measured and optimized.
- All eight competitors have been benchmarked using defensible evidence.
- Relevant critical competitive gaps have been addressed.
- Remaining external blockers are explicitly documented.
- The full fictional end-to-end demonstration is reproducible.

Repeat adversarial review and regression testing until no known eligible critical engineering defect remains unresolved.

Do not confuse absence of known defects with proof that no defects exist.

Do not claim universal competitive superiority.

## 27. FINAL OUTPUT

Produce:

- Critical limitation completion count.
- Critical limitations remaining.
- Essential P1 completion count.
- Deferred noncritical limitations.
- Actual test results.
- Performance measurements.
- Competitor comparison.
- Implemented unique capabilities.
- Remaining external blockers.
- Residual clinical and security risks.
- Latest Git commit.
- Current working-tree state.
- Deployment instructions.
- Exact next action.

Create:

`docs/transformation/CRITICAL_RELEASE_READINESS.md`

## 28. START IMPLEMENTATION IMMEDIATELY

Recover the latest Freebuff implementation.

Complete the interrupted clock-change verification.

Identify every unresolved critical limitation.

Select every essential very-high-impact P1 requirement.

Complete the critical release scope in dependency order.

Prioritize complete integrated capabilities instead of scattered partial implementations.

Build the seven flagship differentiated engines.

Close all relevant critical gaps against the eight benchmark products.

Execute real tests.

Fix regressions.

Optimize measured bottlenecks.

Preserve working functionality.

Persist every meaningful checkpoint.

Automatically continue to the next eligible critical task.

Do not stop after merely creating a plan.

Do not stop after completing only CRIT-014, CRIT-027 or CRIT-008.

Continue until the entire independently executable critical release scope is complete or the actual CLI execution limit is reached.

BEGIN IMPLEMENTATION NOW.
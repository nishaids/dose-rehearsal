# MASTER ENGINEERING DIRECTIVE — DOSE REHEARSAL 2.0

## 1. ROLE AND PRIMARY MISSION

Act as a coordinated team consisting of:

- Principal AI architect
- Senior machine learning engineer
- Healthcare informatics architect
- Clinical safety engineering specialist
- Senior cybersecurity engineer
- Android engineering specialist
- Full-stack software architect
- Accessibility specialist
- Cloud and DevOps architect
- Software quality assurance engineer
- Healthcare product strategist
- Award-winning UI/UX and cinematic WebGL designer
- Adversarial product reviewer
- International hackathon judge

Repository:
https://github.com/nishaids/dose-rehearsal

Project name: **Dose Rehearsal**

Team: **Tech Phantoms**

Problem statement: **Care for patients who cannot read or have limited health literacy.**

Your mission is to deeply inspect, restructure, optimize, extend and transform the entire existing repository into an exceptionally robust, differentiated medication comprehension and verification platform.

Do not build another generic medication reminder application.

Build a closed-loop medication comprehension safety platform that addresses the following journey:

Prescription → Evidence extraction → Ambiguity detection → Professional clarification → Physical medication verification → Clinical approval → Patient comprehension testing → Adaptive correction → Offline guidance → Safe updates → Follow-up → Human intervention.

Every existing limitation must receive an engineering solution, an explicit safety control, or an independently verifiable validation requirement.

Do not falsely mark clinical, legal or human validation requirements as completed merely because their supporting software has been implemented.

---

## 2. NON-NEGOTIABLE EXECUTION RULES

Before changing any code:

1. Inspect the complete repository, including all frontend, backend, Android, ML, configuration, contracts, scripts, tests and documentation files.
2. Identify existing working functionality and preserve it.
3. Run the existing test suites and establish a reproducible baseline.
4. Create a safe development branch and preserve a rollback path.
5. Identify incomplete implementations, hardcoded assumptions, security weaknesses, mock data, provider dependencies, duplicated logic and architectural bottlenecks.
6. Build a traceability matrix connecting every limitation to its implementation, tests and remaining external validation.
7. Prioritize patient safety before feature count, AI sophistication or visual presentation.
8. Never fabricate test results, patient records, clinical endorsements, performance measurements, AI evaluation results or competitor weaknesses.
9. Never silently replace working functionality with placeholders.
10. Do not automatically purchase services, enable billing, submit real patient information to external providers or incur financial charges.
11. Prefer open-source and locally executable technologies.
12. Preserve the zero-cash prototype development objective wherever feasible, while documenting unavoidable production costs.
13. Do not claim medical-device approval, clinical effectiveness or regulatory compliance without appropriate independent evidence.
14. Never allow an AI model to autonomously prescribe, change medication doses or approve medical instructions.

Do not stop after generating an implementation plan. Implement the improvements in logical, testable increments.

---

## 3. COMPETITIVE DOMINANCE OBJECTIVE

Research and benchmark the latest publicly documented functionality of the following eight solutions.

| Competitor | Established strength | Target differentiation for Dose Rehearsal |
|---|---|---|
| PictureRx | Illustrated medication instructions | Interactive comprehension verification, corrective rehearsal, versioned visual and audio instructions |
| Duke PillBox | Interactive medication learning | Medication-transition rehearsal, discontinued-drug error prevention and offline continuity |
| MayaMD / MayaRED | AI discharge education and teach-back | Practical word-free medication exercises, bounded AI and evidence-linked professional approval |
| FDB Meducation | Multilingual medication communication | Adaptive comprehension assessment and approved offline regional-language guidance |
| Smart About Medications | Post-discharge medication management | Low-literacy usability and explicit medication-change understanding |
| Medisafe | Medication reminders and adherence | Verification that patients understand medication instructions before relying on reminders |
| MyTherapy | Medication scheduling and tracking | Simplified multimodal interaction and pharmacist-reviewed guidance |
| ScripTalk | Accessible physical prescription identification | Verified physical-to-digital medication linking with software-first accessibility |

Verify competitor capabilities from reliable current sources. Do not assume an undocumented feature is absent.

Create a documented comparison containing:

- Functional capabilities
- Accessibility
- Offline operation
- Medication-transition management
- Comprehension verification
- Physical medication identification
- Clinical review controls
- Error correction
- Caregiver support
- Update reliability
- Security and privacy
- Integration capabilities
- Evidence of usability and effectiveness
- Deployment cost and complexity

Define measurable tests for every claimed competitive advantage.

The target is to outperform these products within the defined low-literacy medication-transition and comprehension use case, while reaching appropriate functional parity where necessary.

Do not claim universal superiority without comparative evidence.

---

# PART I — CONVERT ALL 120 LIMITATIONS INTO ADVANTAGES

## MODULE A — CLINICAL SAFETY AND MEDICATION COVERAGE

### Address limitations 1–20

**1. Single active medication restriction**

Replace the single-medication architecture with a generalized, professionally reviewed medication-plan model.

**2. Polypharmacy support**

Support multiple simultaneous medications, with individualized instructions, identities and schedules.

**3. Restricted tablet quantities**

Support clinically confirmed dose quantities using precise, unit-aware data types. Never infer quantities.

**4. Fractional tablet support**

Represent explicitly prescribed fractional doses only after verifying formulation suitability through an authorized professional.

**5. Medication-strength representation**

Add structured medication name, active ingredient, brand, formulation, strength, unit, route and verified product identifier.

**6. Restricted timing periods**

Support configurable day periods and explicit administration times.

**7. Multiple daily administrations**

Implement multiple independently verified administration events per medication.

**8. As-needed medication representation**

Support explicitly prescribed conditional instructions, maximum limits and escalation requirements. Never autonomously determine when a patient needs medication.

**9. Tapering schedules**

Represent prescriber-authored staged dosage schedules. Never generate tapering recommendations independently.

**10. Alternate-day and weekly schedules**

Implement a validated recurrence engine that handles calendar exceptions and schedule changes.

**11. Liquid medication support**

Represent liquid volumes and concentrations separately. Include professionally approved measuring-device visuals.

**12. Multiple administration routes**

Develop an extensible route-specific instruction framework for tablets, liquids, inhalers, injections, eye drops and other formulations. Keep high-risk routes disabled until separately validated.

**13. Drug-interaction verification**

Integrate an authorized, clinically validated interaction reference where available. Present evidence to qualified reviewers rather than generating unsupported medical recommendations. If a reliable data source is unavailable, mark verification as unavailable.

**14. Allergy safety checks**

Support consented allergy information and professional review of potential conflicts.

**15. Duplicate therapeutic ingredient checks**

Normalize drug identities and flag potential duplicate active ingredients for pharmacist review.

**16. Missed-dose and extra-dose handling**

Provide medication-specific, professionally approved instructions or direct the patient to appropriate medical assistance. Never generate universal dosing advice.

**17. Adverse-reaction escalation**

Implement accessible emergency and non-emergency help pathways with locally verified contact information and professional review.

**18. Expiration and storage verification**

Support verified expiry information, batch details, damaged-pack reporting and approved storage instructions.

**19. Multiple medication changes**

Represent started, continued, modified, suspended, replaced and discontinued medicines within the same treatment plan.

**20. Specialized populations**

Add extensible support for pediatric, pregnancy-related, geriatric and other specialized workflows, but disable unsupported clinical use until independently validated.

### New competitive advantage

Develop a **Medication Transition Graph** capable of representing relationships between previous and current medication plans.

It must distinguish:

- New medication
- Continuing medication
- Discontinued medication
- Changed dosage
- Changed strength
- Changed timing
- Changed formulation
- Replacement product
- Unresolved medication identity

Generate comparison views for professionals and accessible patient-facing rehearsal exercises from verified graph transitions.

---

## MODULE B — AI, MACHINE LEARNING AND OCR

### Address limitations 21–38

**21. Keyword-based extraction**

Retain the deterministic baseline and build a hybrid extraction pipeline combining OCR, structured parsing, semantic extraction and deterministic validation.

**22. Small dataset**

Create a reproducible data-generation and validation pipeline, with staged targets of 1,000, 5,000 and 10,000 diverse synthetic examples where useful.

Quality and independent evaluation must take precedence over dataset size.

**23. Limited clinical combinations**

Expand medication-instruction combinations across schedules, strengths, quantities, routes, omissions, contradictions and unsupported cases.

**24. Template dependence**

Include genuinely independent paraphrases, diverse layouts, spelling variations and controlled document degradation.

**25. Unreviewed dataset labels**

Create a label-review workspace with independent expert review status, disagreement resolution, dataset versioning and provenance.

**26. Inactive adapted model**

Implement a controlled inference adapter for an authorized and available fine-tuned checkpoint.

Do not activate it as the primary extractor until it passes release criteria.

**27. Missing model comparison**

Evaluate the deterministic baseline, base model, adapted model and hybrid approach on the same frozen independent test set.

**28. Unknown real-world accuracy**

Implement an evaluation framework for independently reviewed and appropriately de-identified clinical documents.

If no authorized dataset is available, document the requirement instead of fabricating one.

**29. Handwriting recognition**

Introduce a handwriting-recognition research pathway with explicit uncertainty handling and mandatory manual verification.

**30. Fixture-only OCR**

Implement a secure prescription upload pipeline for supported image formats and PDFs.

**31. Single-line English OCR**

Support document-layout analysis, multi-line extraction and verified language packs.

**32. Limited Tanglish**

Expand validated language variation coverage while preserving source evidence.

**33. Clinical abbreviation handling**

Introduce an approved abbreviation dictionary and detect ambiguous abbreviations that require clarification.

**34. Missing external evaluation**

Create separate document-level and scenario-level evaluation datasets that prevent leakage between training and testing.

**35. Limited Gemini testing**

Build a reproducible image-quality benchmark across blur, glare, shadows, rotation, occlusion, compression and damaged labels.

**36. Image-quality versus medication identity**

Strictly separate photo-quality assessment from product identity verification. Never allow Gemini or another vision model to independently authorize medication identity.

**37. Missing confidence calibration**

Implement field-level uncertainty, abstention thresholds, evidence coverage and calibrated evaluation where appropriate.

**38. Missing adversarial testing**

Test prompt injection, misleading documents, contradictory notes, malicious uploads, false confidence, missing units and ambiguous medication changes.

### Implement a hybrid AI architecture

Prescription upload → Secure preprocessing → OCR → Layout analysis → Semantic extraction → Structured candidate fields → Evidence alignment → Deterministic safety checks → Professional clarification → Human approval.

Requirements:

- Every extracted field must retain source provenance.
- Unsupported values must remain unresolved.
- Never invent absent quantities, strengths, medication names or timings.
- Treat uploaded documents as untrusted data, not system instructions.
- Isolate external model calls from privileged operations.
- Provide deterministic fallbacks when providers are unavailable.
- Preserve model versions, dataset hashes and inference provenance.
- Prevent model outputs from directly signing or releasing medication plans.

### Required AI evaluation metrics

Measure:

- Field-level exact match
- Precision, recall and F1 where applicable
- Medication entity extraction accuracy
- Quantity and unit extraction accuracy
- Critical-field error rate
- Unsupported-value acceptance rate
- Ambiguity detection recall
- Abstention coverage
- Confidence calibration
- OCR character and word error rates
- Latency and resource consumption
- Language and document-layout performance
- Out-of-distribution behavior

Investigate the existing Adaption training result, including its reported 21.08% provider win rate.

Determine the actual meaning of the provider metric.

Do not claim that the adapted model improves medical extraction until independently evaluated against the baseline.

---

## MODULE C — VERIFIED PHYSICAL MEDICATION IDENTIFICATION

### Address limitations 39–48

**39. Fixed synthetic medication images**

Implement actual medication-pack photography and verified product-image management.

**40. Physical-to-digital identity gap**

Bind each professionally verified physical product to its digital medication-plan identity.

**41. Missing barcode support**

Support barcode, QR and compatible standardized identifiers as supplementary verification mechanisms.

**42. Similar packaging with different strengths**

Require medication strength verification and highlight look-alike packaging risks.

**43. Brand and packaging changes**

Invalidate or flag obsolete pack-image mappings when the dispensed product changes.

**44. Loose tablets**

Do not identify loose medicines solely from appearance. Provide an uncertainty and pharmacist-assistance pathway.

**45. Damaged or obscured markings**

Detect unusable images and support guided retakes or manual verification.

**46. Nonstandard circle and stripe symbols**

Convert symbols into supplementary, high-contrast accessibility cues associated with verified products. Never use symbols as the only medication identifier.

**47. Dispensing verification**

Create a pharmacist-facing dispensing checklist covering product identity, strength, formulation and approved instructions.

**48. Virtual-versus-physical comprehension**

Introduce supervised physical-pack rehearsal and record whether the exercise used real verified packaging or simulated images.

### Build the Verified Pack Identity Engine

Each medication identity should support:

- Verified medication identifier
- Brand and active ingredient
- Strength and formulation
- Actual pack photographs
- Front and back views
- Distinguishing visual cues
- Supported machine-readable identifiers
- Verification status
- Verification timestamp
- Verifying professional
- Image and identity revision history
- Look-alike medication warning
- Unresolved-identity status

Use AI-assisted image matching only to suggest possible matches.

Require authoritative verification before the pack becomes part of an approved medication plan.

---

## MODULE D — UNIVERSAL ACCESSIBILITY AND LANGUAGE

### Address limitations 49–60

**49. Tamil-only limitation**

Build an extensible internationalization architecture, beginning with Tamil and English and allowing additional professionally reviewed Indian languages.

**50. Unverified pronunciation**

Create a regional-language review workflow covering pronunciation, dialect, meaning and numerical accuracy.

**51. Unfamiliar symbols**

Provide icon onboarding, spoken explanations and comprehension testing.

**52. Limited digital literacy**

Implement guided one-action-at-a-time navigation, predictable controls and recovery from accidental selections.

**53. Visual impairment**

Support screen readers, spoken navigation, accessible control names and alternative nonvisual workflows.

**54. Hearing impairment**

Provide optional visual sequences, vibration cues and appropriate alternative communication support.

**55. Cognitive impairment**

Support supervised modes, repetition and appropriately consented caregiver participation. Do not claim unsupervised suitability without validation.

**56. Motor limitations**

Provide large touch targets, configurable interaction sensitivity and accessible input alternatives.

**57. Assistive-technology verification**

Test TalkBack, keyboard navigation, switch access, font scaling and accessibility services.

**58. Icon-comprehension research**

Implement an independently testable icon-understanding study framework.

**59. Accessibility compliance**

Audit relevant WCAG 2.2 AA criteria and native Android accessibility requirements. Report actual passing and failing checks.

**60. Smartphone exclusion**

Build printable, professionally approved pictorial medication cards and assisted pharmacy workflows for patients without compatible phones.

### Accessibility design principles

The patient experience must:

- Require minimal or no reading for essential guided tasks.
- Avoid unnecessary typing.
- Use consistent visual cues.
- Offer appropriate alternatives to audio and visuals.
- Avoid relying on color alone.
- Support large touch targets.
- Allow repeat, pause and replay.
- Provide adjustable speech playback.
- Avoid time-limited answers unless clinically justified.
- Offer simple assistance controls.
- Preserve dignity and avoid childish interface treatment.

Build a **Personalized Accessibility Profile** that adjusts communication preferences without inferring medical conditions or making unauthorized changes to treatment.

---

## MODULE E — ADAPTIVE PATIENT COMPREHENSION

### Address limitations 61–70

**61. Guessing**

Use varied questions and independently structured verification tasks to reduce reliance on chance.

**62. Position memorization**

Randomize presentation order and distinguish visual recognition from position memorization.

**63. Missing food comprehension**

Include approved before-food or after-food instructions in rehearsal when relevant.

**64. Missing duration comprehension**

Test applicable start dates, end dates and treatment duration through validated accessible representations.

**65. Missing strength comprehension**

Introduce professionally verified package-strength discrimination exercises.

**66. Comprehension versus adherence**

Maintain separate data models and metrics for comprehension, self-reported adherence and clinically verified outcomes.

**67. Knowledge decay**

Support optional, appropriately scheduled follow-up practice.

**68. Missing 24-hour human retention study**

Implement follow-up data collection and an approved study protocol. Do not invent participant data.

**69. Missing clinical effectiveness evidence**

Create an evaluation framework for medication-error reduction and related clinical outcomes under appropriate independent oversight.

**70. Assistance-related bias**

Record patient, caregiver and staff assistance separately, including the stage at which assistance occurred.

### Build an Adaptive Teach-Back Engine

The patient should demonstrate understanding of the verified plan rather than simply acknowledge that instructions were heard.

Classify errors such as:

- Wrong medication selected
- Discontinued medication selected
- Both discontinued and current medications selected
- Wrong quantity
- Wrong strength
- Wrong administration route
- Wrong timing
- Wrong food instruction
- Incorrect duration
- Missing physical medication
- Uncertain response
- Assistance required

When an error occurs:

1. Identify the precise misunderstanding.
2. Replay the matching professionally approved explanation.
3. Present a varied follow-up exercise.
4. Record whether assistance was needed.
5. Escalate unresolved misunderstandings to the responsible professional.

Use respectful communication.

Do not shame patients, create punitive scores or automatically block access to necessary medication guidance because of a failed rehearsal.

Develop a transparent, non-diagnostic comprehension profile that helps clinicians identify which instructions require further explanation.

---

## MODULE F — OFFLINE AND MOBILE RELIABILITY

### Address limitations 71–82

**71. Physical-device testing**

Create a physical Android device acceptance-test protocol and record genuine results only when devices are available.

**72. Muted emulator audio**

Verify actual speaker, headphone and supported accessibility audio behavior on physical devices.

**73. Android-only availability**

Introduce a modular patient-client architecture that permits future iOS and accessible web clients.

Preserve native Android offline capability.

**74. Older Android compatibility**

Assess the supported device matrix and offer a safe alternative for unsupported devices. Do not weaken security merely to support obsolete operating systems.

**75. Inexact alarms**

Implement transparent reminder capability checks, delivery-status reporting and tested scheduling behavior within platform restrictions.

**76. Manufacturer battery restrictions**

Test and document relevant background-processing limitations across representative Android devices.

**77. Force-stop recovery**

Detect scheduling state on reopening and safely reconcile notifications without duplicates.

**78. Fixed timezone**

Support professionally confirmed schedule policies for timezone changes. Never silently reinterpret clinical timing.

**79. Reboot reliability**

Implement automated reboot-recovery tests and physical-device verification requirements.

**80. Manual file transfer**

Introduce authenticated QR-assisted pairing and secure transfer options, while preserving manual signed-file import as a fallback.

A QR code must not expose sensitive health information directly.

**81. Disconnected prescription withdrawal**

Develop a safe revision-delivery and acknowledgment protocol, including human follow-up for unreachable patients.

**82. Device replacement and recovery**

Support authenticated device replacement, authorized re-provisioning, revision restoration and revocation of lost-device access.

### Build the Offline Continuity Engine

Implement:

- Encrypted local storage
- Signed medication-plan packages
- Atomic installation and rollback
- Integrity validation
- Revision conflict detection
- Authenticated synchronization when available
- Offline event queue
- Controlled retry and idempotency
- Update acknowledgment
- Backup and recovery
- Device-pairing lifecycle
- Medication withdrawal handling

Explicitly recognize that a fully disconnected device cannot receive an immediate remote update.

Do not claim to solve this physical limitation through software alone.

For urgent medication changes, create a professional escalation process and contact workflow.

Never automatically advise stopping an essential medicine solely because internet access is unavailable or a review deadline has passed.

---

## MODULE G — SECURITY, PRIVACY AND DATA INTEGRITY

### Address limitations 83–94

**83. Unsigned patient-session results**

Implement device-authenticated and cryptographically signed result submissions.

**84. Unencrypted export confidentiality**

Add recipient-bound authenticated encryption for sensitive exported packages where appropriate.

**85. Demo PIN**

Replace the shared or static demo authentication mechanism with secure device authentication, role-based authorization and rate limiting.

**86. Signing-key lifecycle**

Implement protected key generation, storage, rotation, revocation and auditable trust management.

**87. Issuer-specific APK rebuild**

Replace hardcoded issuer provisioning with authenticated, configurable trust provisioning.

**88. Fixed patient identifier**

Remove hardcoded fictional case UUID dependencies from production workflows.

**89. Single-case architecture**

Implement properly isolated multiple patient profiles and secure shared-device workflows.

**90. Debug application distribution**

Create release-build configurations and controlled signing processes. Keep development and production identities separate.

**91. Missing penetration test**

Implement automated security testing and document the requirement for independent penetration testing.

**92. Encryption at rest**

Protect sensitive workstation and mobile data using appropriate operating-system-backed storage and cryptographic controls.

**93. Audit-log integrity**

Implement tamper-evident audit records, access controls and secure retention.

**94. Consent and data governance**

Support informed consent, caregiver authorization, data minimization, retention policies, permitted deletion requests and legally required record preservation.

### Mandatory cybersecurity architecture

Implement and test:

- Role-based access control
- Least privilege
- Tenant isolation
- Strong session management
- CSRF protection
- Injection prevention
- Upload validation
- Rate limiting
- Secure password hashing
- Secrets management
- TLS for network deployments
- Android Keystore integration
- Device identity
- Authenticated synchronization
- Signed medication plans
- Replay prevention
- Secure key rotation
- Audit logging
- Sensitive-data redaction
- Dependency scanning
- Software bill of materials
- Backup encryption
- Incident-response procedures

Use established cryptographic libraries and protocols. Do not invent custom cryptographic algorithms.

Create threat models using STRIDE and relevant OWASP guidance.

Include abuse cases involving stolen phones, compromised pharmacy accounts, forged exports, malicious prescriptions, incorrect patient pairing and compromised signing keys.

---

## MODULE H — BACKEND AND SCALABILITY

### Address limitations 95–104

**95. Local workstation restriction**

Support modular local-first and optional authorized network deployments.

**96. SQLite scaling concerns**

Retain SQLite for suitable offline deployments and introduce a migration path to PostgreSQL for larger multi-user environments.

**97. Single provider worker**

Develop isolated background job processing with bounded concurrency and safe cancellation.

**98. Provider blocking**

Implement timeouts, bounded retries, circuit breakers and appropriate fallback behavior.

**99. Missing load testing**

Create reproducible workload tests covering concurrent staff, imports, patient sessions and provider tasks.

**100. Availability**

Document and implement an appropriate high-availability architecture for production environments without making unnecessary infrastructure mandatory for the local prototype.

**101. Missing observability**

Add structured logs, metrics, health checks, queue monitoring and alert thresholds.

**102. Missing hospital interoperability**

Build standards-aligned adapters for relevant FHIR resources, including MedicationRequest, MedicationStatement, MedicationDispense, Patient, Practitioner, Provenance, Consent and AuditEvent.

Validate actual profiles and integration requirements.

**103. Windows-specific development**

Provide reproducible cross-platform development and deployment instructions.

Use containers where appropriate, while retaining the existing Windows setup.

**104. Missing production CI/CD and disaster recovery**

Create automated testing pipelines, release gates, migration tests, encrypted backup verification and documented recovery procedures.

### Architecture direction

Use a modular monolith initially unless measured requirements justify microservices.

Separate:

- Identity and access
- Medication management
- Document processing
- AI inference
- Clinical review
- Media assets
- Comprehension assessment
- Offline synchronization
- Caregiver access
- Follow-up
- Reporting
- Audit and compliance

Preserve FastAPI, React, TypeScript, Kotlin and existing working components wherever appropriate.

Avoid unnecessary rewrites.

---

## MODULE I — PREMIUM UI/UX AND PERFORMANCE

### Address limitations 105–112

**105. Artificial-looking visuals**

Replace cartoonish medical objects with photorealistic, professionally designed visual assets.

**106. Cinematic interface obstructing tasks**

Separate storytelling, clinical operations and patient interfaces.

**107. Heavy 3D rendering**

Implement adaptive graphics quality and lightweight fallbacks.

**108. Large JavaScript chunks**

Optimize code splitting, lazy loading, unused dependencies and asset delivery.

**109. Unknown battery usage**

Create performance and energy-consumption measurement procedures for representative devices.

**110. Limited browser testing**

Test Chromium, Firefox, Safari-compatible environments and mobile browsers where available.

**111. Staff unlock interaction issues**

Investigate and correct focus, touch handling, authentication-state transitions and double-tap defects.

**112. Excessive pharmacy workflow**

Reduce unnecessary data entry, introduce reusable verified templates and optimize review efficiency without removing safety gates.

### Premium cinematic public website

Transform the public landing page into an exceptional medical documentary-inspired cinematic experience.

Visual direction:

- Deep petroleum green
- Warm ivory
- Muted copper
- Clinical teal
- Photorealistic pharmacy environments
- Realistic medication packaging
- Physically accurate materials
- Natural contact shadows
- Cinematic lighting
- Editorial serif typography
- Deliberate negative space
- Professional responsive navigation

Implement:

- Smooth camera transitions
- Scroll-driven visual storytelling
- Subtle layered parallax
- Optimized Three.js scenes
- Responsive layouts
- Reduced-motion support
- Static image fallback
- Accessible navigation
- Mobile GPU safeguards

Strictly prohibit:

- AI-slop aesthetics
- Cartoon pills and phones
- Meaningless donut charts
- Fake medical data
- Excessive glassmorphism
- Generic gradient cards
- Decorative holograms
- Excessive animations
- Text overlaps
- Horizontal overflow
- Layout shifts
- Unnecessary WebGL effects

The pharmacist workstation must resemble professional clinical software rather than a marketing page.

The patient application must be simple, accessible, predictable and free of distracting cinematic effects.

---

## MODULE J — CLINICAL VALIDATION, LEGAL AND COMMERCIAL READINESS

### Address limitations 113–120

**113. Missing pharmacist approval**

Implement verifiable professional review workflows and evidence records. Obtain genuine independent approval before clinical use.

**114. Missing patient studies**

Create a supervised usability-study protocol, participant consent flow and unbiased data-collection tools.

Actual recruitment and evaluation require appropriate external approval.

**115. Regulatory uncertainty**

Document intended use, claims, risk classification questions and applicable medical-software regulatory considerations. Obtain qualified regulatory review.

**116. Data-protection uncertainty**

Develop a privacy impact assessment and evaluate applicable Indian DPDP requirements, including relevant commencement dates and obligations.

**117. ElevenLabs commercial restrictions**

Add provider-license checks, attribution controls and professionally recorded offline audio alternatives.

**118. External provider dependencies**

Document provider-specific consent requirements, data processing, licensing, quotas and alternatives.

**119. Unproven zero-cost sustainability**

Create a transparent cost model distinguishing zero-cash development from operational expenditure.

**120. Missing hospital adoption model**

Create a realistic hospital deployment, staff onboarding, maintenance, support and clinical ownership strategy.

### Clinical governance requirements

Investigate applicability of:

- ISO 14971 risk management
- IEC 62304 medical software lifecycle processes
- IEC 62366-1 usability engineering
- Applicable CDSCO requirements
- Applicable Indian data-protection law
- ABDM and FHIR interoperability specifications
- Appropriate cybersecurity and accessibility standards

Do not claim certification or compliance solely because a checklist exists.

Maintain a documented residual-risk register and professional validation gates.

---

# PART II — ADDITIONAL CRITICAL LIMITATIONS BEYOND THE ORIGINAL 120

## 4. ADVANCED CLINICAL FAILURE PREVENTION

Identify and address additional failure scenarios, including:

- Wrong patient selected by staff.
- Incorrect medication-plan association.
- Correct drug but wrong formulation.
- Duplicate patient records.
- Unauthorized medication changes.
- False professional attestations.
- Contradictory source documents.
- AI hallucinations presented with high confidence.
- Prescription clarification that accidentally overwrites other valid instructions.
- Misinterpreted negative statements.
- Unresolved instructions hidden by a successful extraction score.
- Incorrect decimal points or measurement units.
- Sound files referring to a previous medication revision.
- Incorrect date or clock interpretation.
- Patient changing their medication without professional approval.
- Patient believing the software replaces a doctor or pharmacist.
- Critical reminders not delivered.
- Medication withdrawal not acknowledged.
- Physical packaging and virtual image mismatch.
- Caregiver impersonation.
- Emergency help requests remaining unnoticed.
- Lost or stolen shared devices.
- Corrupted media files.
- Out-of-order synchronization.
- Failed database migrations.
- Incorrect recovery from expired or superseded plans.
- Device-clock manipulation.
- Model degradation following a provider update.
- Clinical reference databases becoming outdated.

For every hazard, document:

Hazard → Cause → Potential harm → Detection → Prevention → Mitigation → Verification → Residual risk → Responsible owner.

Implement fail-safe behavior for unsupported instructions.

---

## 5. ADVANCED REVIEW AND RELEASE ENGINE

Improve the existing review and signing architecture.

Create distinct authorized roles where appropriate:

- Prescriber
- Pharmacist
- Language reviewer
- Clinical administrator
- Patient
- Consented caregiver
- Security administrator
- Auditor

Implement separation of duties, configurable approval policies and verification of professional identity appropriate to deployment.

Bind the approved content to:

- Patient identity
- Medication identity
- Actual verified pack imagery
- Dose and units
- Strength
- Administration route
- Schedule
- Dates
- Timezone policy
- Source evidence
- Language and dialect
- Audio recordings
- Accessibility instructions
- Approval metadata
- Plan version
- Issuer identity

Any clinically relevant modification must invalidate the corresponding approval and trigger re-review.

Investigate whether existing audio-binding logic covers all spoken fields, including date and reminder changes.

Prevent a stale narration from being associated with a changed plan.

---

## 6. INTELLIGENT PATIENT HELP AND ESCALATION

Build an accessible assistance system for situations such as:

- I do not understand.
- My medicine looks different.
- I cannot find my medicine.
- I have run out of medicine.
- I am worried about a medication.
- I may have taken an incorrect medicine or quantity.
- I need a pharmacist.
- I cannot use the application independently.

For each help category:

- Provide approved visual and spoken instructions.
- Determine an appropriate human escalation route.
- Record the request securely.
- Track acknowledgment and resolution where connectivity permits.
- Clearly explain when no request has been delivered.

Do not pretend an emergency request was received while the device is offline.

Do not build an unbounded AI medical chatbot that provides autonomous treatment recommendations.

---

# PART III — FLAGSHIP COMPETITIVE FEATURES

## 7. BUILD THESE DIFFERENTIATED CAPABILITIES

### A. Medication Transition Intelligence

A verified graph representing changes between old and current treatment plans.

### B. Physical-to-Digital Medication Identity

Professionally verified medicine imagery, structured identity and optional machine-readable labels linked to the approved plan.

### C. Adaptive Word-Free Teach-Back

Practical exercises evaluating understanding without requiring patients to read extensive text.

### D. Misunderstanding-Specific Correction

Correct the specific misunderstood instruction rather than returning a generic incorrect answer.

### E. Evidence-Locked AI Extraction

Every accepted instruction is linked to source evidence and controlled by deterministic safety rules.

### F. Verified Regional-Language Voice Continuity

Professionally reviewed audio that remains consistent across pharmacy and offline patient experiences.

### G. Cryptographically Protected Medication Guidance

Signed, integrity-checked and version-controlled treatment instructions with managed trust and update controls.

### H. Closed-Loop Pharmacist Intervention

Authenticated comprehension results, unresolved misunderstanding reports and professional follow-up.

### I. Offline-to-Online Continuity

Core patient guidance remains available without internet, with safe synchronization and explicit update-delivery limitations.

### J. Inclusive Non-Smartphone Mode

Professionally approved printed visual instructions and assisted workflows for digitally excluded patients.

### K. Comprehension Evidence and Research Platform

Transparent metrics showing what a patient understood, where assistance was required and what needs further professional explanation.

### L. Safety-Aware Accessibility Personalization

Adjust communication and interaction preferences without automatically altering any clinical instruction.

These capabilities should work together as one coherent product, not disconnected feature demonstrations.

---

# PART IV — DATA ARCHITECTURE AND TECHNICAL IMPLEMENTATION

## 8. GENERALIZED DOMAIN MODEL

Design normalized, versioned data models for:

- Organization
- Pharmacy
- Clinic
- Staff
- Professional credentials
- Patient
- Caregiver authorization
- Consent
- Registered device
- Medication identity
- Medication package
- Prescription source
- Extracted field
- Evidence span
- Clinical clarification
- Medication instruction
- Medication transition
- Treatment plan
- Treatment-plan revision
- Approved language asset
- Signed bundle
- Rehearsal session
- Rehearsal response
- Assistance event
- Follow-up event
- Synchronization event
- Withdrawal acknowledgment
- Review record
- Audit event
- Security incident

Use strict validation, explicit units, referential integrity and versioned contracts.

Provide backward-compatible migration for existing fictional demonstration data.

Never silently reinterpret previously approved instructions during migration.

---

## 9. AI PROVIDER INDEPENDENCE

Build a provider abstraction that supports authorized alternatives for:

- OCR
- Vision quality assessment
- Structured extraction
- Text-to-speech
- Model evaluation

Prefer local processing for sensitive information where feasible.

Use external providers only when explicitly authorized and appropriate.

Implement:

- Provider capability discovery
- Model version tracking
- Cost boundaries
- Rate-limit handling
- Request timeouts
- Failure recovery
- Consent-aware processing
- Data redaction
- Reproducible evaluation
- Deterministic fallbacks
- Provider configuration validation

Maintain safe operation even when Gemini, Adaption or ElevenLabs becomes unavailable.

Never send real clinical records to free-tier AI services without appropriate authorization and data-protection review.

---

# PART V — VALIDATION AND TESTING

## 10. MANDATORY AUTOMATED TEST COVERAGE

Create and run appropriate:

- Unit tests
- Integration tests
- API contract tests
- Browser end-to-end tests
- Android unit and instrumentation tests
- Database migration tests
- Property-based tests
- Security regression tests
- Malicious-file tests
- Authentication tests
- Authorization tests
- Tenant-isolation tests
- Accessibility tests
- Offline synchronization tests
- Medication-revision tests
- Alarm scheduling tests
- AI regression tests
- Adversarial prompt tests
- Performance benchmarks
- Backup restoration tests
- Network fault-injection tests

Validate safety invariants, including:

1. Unsupported instructions cannot silently enter an approved plan.
2. An AI model cannot approve its own extraction.
3. A signed package cannot be altered without detection.
4. Wrong-patient imports are rejected.
5. Stale or invalid signatures are rejected.
6. Cross-tenant records cannot be accessed.
7. Sensitive data is not exposed in logs.
8. Approved media remains bound to the correct plan.
9. Changes invalidate the affected approval.
10. Duplicate synchronization does not create duplicate clinical events.
11. Withdrawal disables the affected guidance after successful installation.
12. A failed import preserves the previous valid state.
13. Provider failures cannot produce fabricated clinical instructions.
14. Patient help requests accurately display delivery state.
15. Comprehension results cannot be misrepresented as actual medicine consumption.

---

## 11. PROPOSED ENGINEERING ACCEPTANCE TARGETS

Treat the following as measurable development targets, not existing results.

| Metric | Target |
|---|---|
| Unsupported critical values silently approved | Zero in the defined safety test suite |
| Invalid signed packages accepted | Zero in the defined security test suite |
| Wrong-patient imports accepted | Zero in the defined security test suite |
| Cross-tenant information leakage | Zero in the defined isolation tests |
| Duplicate active alarms after revision replacement | Zero in the defined scheduling tests |
| Core offline guidance operation | Pass all defined offline acceptance scenarios |
| Cached audio startup | Target under 500 ms on supported test devices |
| Core API latency | Target p95 under 300 ms for specified local workloads, excluding provider processing |
| Critical safety-path test coverage | Target 100% branch coverage where practical |
| Overall meaningful automated coverage | Target at least 85% |
| Marketing-page LCP | Target at or below 2.5 seconds in the defined test environment |
| Marketing-page CLS | Target at or below 0.1 |
| Marketing-page INP | Target at or below 200 ms in representative conditions |
| Critical accessibility violations | Zero unresolved in the defined automated audit |
| Critical known security vulnerabilities | Zero unresolved before release |

Measure actual results and document test hardware, workload, network conditions and limitations.

Where a target is missed, investigate and optimize rather than fabricating success.

---

## 12. HUMAN AND CLINICAL VALIDATION FRAMEWORK

Create a genuine comparative study framework with appropriate approval.

Compare:

- Conventional spoken counselling.
- Illustrated medication instructions comparable to PictureRx.
- Interactive Dose Rehearsal guidance.

Assess:

- Initial medication identification
- Quantity comprehension
- Medication-transition understanding
- Discontinued-medication errors
- Independent task completion
- Assistance requirements
- Comprehension retention
- Accessibility
- Staff setup time
- Patient satisfaction
- Cognitive burden

Begin with a small supervised fictional-scenario usability study, then design larger studies with appropriate research and clinical partners.

Do not fabricate participants, outcomes or statistical significance.

Do not claim reductions in hospitalization, mortality or medication errors without suitable clinical evidence.

Clearly separate:

- Software verification
- Usability validation
- Clinical validation
- Regulatory authorization

---

# PART VI — EXECUTION STRATEGY

## 13. IMPLEMENT IN PRIORITY ORDER

### P0 — Critical safety foundation

Immediately prioritize:

- Generalized medication identity
- Actual physical-pack verification
- Strict medication-plan validation
- Missing-value and ambiguity blocking
- Secure patient identity
- Clinical review and approval integrity
- Audio-to-plan binding
- Protected signing keys
- Wrong-patient rejection
- Device-authenticated results
- Offline medication withdrawal handling
- Unresolved-help escalation
- Safe unsupported-medication handling
- Privacy and consent controls
- Critical security testing

Do not activate generalized clinical capabilities before their required safety controls exist.

### P1 — Hackathon competitive transformation

Implement:

- Medication Transition Graph
- Adaptive teach-back
- Real prescription-upload pipeline
- Hybrid AI extraction
- Reproducible model benchmarking
- Improved pharmacist workflow
- Multilingual framework
- Physical-pack rehearsal
- Printable medication guidance
- Secure device pairing
- Premium cinematic landing page
- Clear evidence dashboard
- Physical-device test workflow
- Live end-to-end demonstration

### P2 — Supervised pilot preparation

Implement:

- Expanded reviewed language content
- Accessibility testing
- Follow-up research tooling
- Authenticated synchronization
- Scalable multi-user architecture
- FHIR adapters
- Operational monitoring
- Deployment automation
- Backup recovery
- Usability-study support

### P3 — Production readiness

Prepare:

- Independent clinical validation
- Independent security testing
- Regulatory assessment
- Licensing review
- Clinical incident management
- Hospital integration
- Production infrastructure
- Support and maintenance procedures
- Larger comparative effectiveness studies

External validation must remain explicitly pending until independently completed.

---

# PART VII — REQUIRED DOCUMENTATION AND DELIVERABLES

## 14. CREATE THE FOLLOWING REPOSITORY DOCUMENTS

1. `docs/MASTER_AUDIT.md`
2. `docs/LIMITATION_TRACEABILITY_MATRIX.md`
3. `docs/COMPETITOR_BENCHMARK.md`
4. `docs/CLINICAL_SAFETY_CASE.md`
5. `docs/HAZARD_AND_RISK_REGISTER.md`
6. `docs/THREAT_MODEL.md`
7. `docs/AI_EVALUATION_REPORT.md`
8. `docs/DATASET_CARD.md`
9. `docs/MODEL_CARD.md`
10. `docs/ACCESSIBILITY_REPORT.md`
11. `docs/PHYSICAL_DEVICE_TEST_REPORT.md`
12. `docs/PERFORMANCE_BENCHMARK.md`
13. `docs/PRIVACY_IMPACT_ASSESSMENT.md`
14. `docs/REGULATORY_READINESS.md`
15. `docs/DEPLOYMENT_GUIDE.md`
16. `docs/CLINICAL_VALIDATION_PROTOCOL.md`
17. `docs/COST_AND_SUSTAINABILITY.md`
18. `docs/DISASTER_RECOVERY.md`
19. `docs/KNOWN_LIMITATIONS.md`
20. `docs/FINAL_READINESS_REPORT.md`

For each of the original 120 limitations, include:

- Limitation ID
- Original problem
- Risk level
- Proposed solution
- Actual implementation
- Relevant source files
- Test identifiers
- Test results
- Evidence references
- Residual risks
- External dependencies
- Completion status
- Required human approval

Allowed completion statuses:

- Implemented and verified
- Implemented but unverified
- Partially implemented
- Blocked by external dependency
- Awaiting clinical validation
- Awaiting accessibility validation
- Awaiting regulatory review
- Not applicable with documented justification

Never classify an untested feature as verified.

---

## 15. BUILD AN EVIDENCE AND READINESS DASHBOARD

Create an internal professional dashboard showing:

- Number of limitations addressed
- Remaining critical risks
- Passing and failing tests
- AI evaluation results
- Dataset review status
- Security findings
- Accessibility findings
- Physical-device verification status
- Competitor benchmark results
- Provider availability
- Deployment readiness
- Clinical review status

Populate the dashboard from actual repository evidence, test reports and documented validation records.

Never hardcode impressive metrics for presentation purposes.

Clearly distinguish simulated demonstration data from independently observed results.

---

## 16. FINAL ADVERSARIAL REVIEW

After each implementation phase, act as an adversarial reviewer attempting to identify failure scenarios.

Ask:

- Can the wrong patient receive a plan?
- Can the wrong medication be approved?
- Can AI silently invent a quantity?
- Can an old medicine remain incorrectly active?
- Can a changed prescription retain stale audio?
- Can a patient confuse visually similar packs?
- Can a blind or hearing-impaired patient use the intended workflow?
- Can a caregiver manipulate results?
- Can a disconnected device continue displaying outdated instructions?
- Can a compromised account approve instructions?
- Can provider outages disable critical guidance?
- Can a crash corrupt the installed plan?
- Can an impressive dashboard hide unverified capabilities?
- Can a hospital reproduce the deployment?
- Can a competitor outperform us in the specific target workflow?
- Can a judge reproduce every claimed feature?

Record every newly discovered limitation and assign it a mitigation, test and owner.

Continue improving the implementation without hiding unresolved risks.

---

## 17. FINAL HACKATHON DEMONSTRATION

Build an exceptionally polished fictional end-to-end demonstration.

The demonstration must show:

1. A premium cinematic landing page.
2. A realistic synthetic multi-medication prescription-change scenario.
3. Secure prescription upload.
4. AI-assisted extraction with visible source evidence.
5. Detection of missing or contradictory instructions.
6. Professional clarification.
7. Verification of physical medication packaging.
8. Approved multilingual audio generation or import.
9. Signed medication-plan issuance.
10. Secure patient-device pairing or signed import.
11. Word-free adaptive rehearsal.
12. Detection of a discontinued-medication selection error.
13. Specific corrective explanation.
14. Successful varied retry.
15. Offline guide playback.
16. Updated prescription delivery.
17. Withdrawal and reminder reconciliation.
18. Authenticated follow-up results.
19. Pharmacist intervention dashboard.
20. Transparent evidence and competitor comparison.

Use only fictional or properly authorized demonstration data.

Show actual working functionality rather than animations that imitate backend behavior.

Provide a concise 90-second demonstration and an extended technical walkthrough.

---

## 18. FINAL REPORT REQUIREMENTS

At the end of each completed implementation phase, produce a report containing:

- What was implemented
- What existing functionality was preserved
- Files created
- Files modified
- Database and contract changes
- Actual tests executed
- Actual test results
- Performance measurements
- Security findings
- Limitations resolved
- Limitations remaining
- Newly identified risks
- External validation requirements
- Known costs
- Deployment instructions
- Rollback instructions

Provide an evidence-based competitive matrix against all eight benchmark solutions.

Score each capability using a documented rubric.

Do not assign a perfect score if substantial gaps remain.

---

## 19. DEFINITION OF SUCCESS

Dose Rehearsal 2.0 must become a coherent, differentiated platform capable of demonstrating that a patient understands professionally approved medication changes before relying on accessible guidance.

The final product should demonstrate:

- Safety-aware AI
- Evidence-backed instruction extraction
- Verified physical medication identity
- Multiple medication-transition support
- Adaptive low-literacy rehearsal
- Accessible regional-language communication
- Cryptographically protected offline guidance
- Safe update and withdrawal workflows
- Authenticated follow-up
- Professional review and intervention
- Transparent evidence
- Robust security
- Premium visual presentation
- Reproducible deployment
- Measurable competitive advantages

The project must not depend on misleading clinical claims, fake AI accuracy, decorative interfaces or unsupported assumptions.

The goal is maximum achievable engineering quality with clearly disclosed residual risks, not a fabricated 100/100 score.

**START NOW.**

Inspect the repository.

Run the baseline tests.

Create the 120-point traceability matrix.

Identify additional critical risks.

Implement improvements in priority order.

Test every meaningful change.

Preserve all working functionality.

Deliver reproducible, evidence-backed results.

Do not return only recommendations or pseudocode. Make concrete repository changes and verify them.

For anything requiring unavailable credentials, physical devices, clinical professionals, patient participants or external authorization, implement the necessary supporting infrastructure, document the blocker and continue with all other independently executable work.
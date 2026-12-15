# DOSE REHEARSAL
## Product Requirements Document (PRD)

**Tagline:** Scan. Understand. Protect.

**Version:** 1.0 — Hackathon MVP  
**Product Type:** AI-powered medication understanding and caregiver safety platform

---

## 1. Product Overview

Dose Rehearsal is a medication safety platform designed to help patients understand their prescribed medicines and coordinate medication activities with family caregivers.

The platform combines AI-assisted medicine identification, accessible medication instructions, Tamil voice assistance, shared caregiver coordination, and pharmacist oversight.

Patients can scan medicine packages, compare identified medicines against a pharmacist-approved medication plan, and practise understanding which medicine to take, how much to take, and when to take it.

Family caregivers can coordinate medication records through DoseShield, which identifies duplicate administration records for the same scheduled dose.

Pharmacists can review medicine discrepancies, approve medication plans, and monitor patient understanding and caregiver activity.

### 1.1 Problem Statement

Patients may struggle with medication instructions because of:
- Difficulty reading or understanding prescription labels.
- Confusion between old and newly prescribed medicines.
- Similar-looking medicine packages.
- Language and accessibility barriers.
- Dependence on memory for medication schedules.
- Poor communication between family caregivers.
- Lack of visibility into whether a scheduled dose has already been recorded by another caregiver.

### 1.2 Proposed Solution

Dose Rehearsal provides five connected capabilities:

1. AI Medicine Intelligence Scanner.
2. Adaptive Medication Understanding.
3. Tamil Voice Companion.
4. DoseShield — Shared Medication Safety Network.
5. Pharmacist and Patient Safety Dashboard.

---

## 2. Target Users and Roles

### 2.1 Patient
- Scans medicine packages.
- Views medicine identification results.
- Accesses pharmacist-approved medication instructions.
- Practises medication understanding through visual interactions.
- Listens to Tamil voice instructions.
- Requests help when confused.

### 2.2 Pharmacist
- Creates patient profiles.
- Adds and reviews medication information.
- Approves medication plans.
- Reviews scanner discrepancies.
- Monitors rehearsal performance.
- Reviews caregiver activity.

### 2.3 Caregiver
- Joins an authorised patient profile.
- Views the approved medication schedule.
- Records medication administration.
- Receives duplicate-dose warnings.
- Views activity recorded by other caregivers.

---

## 3. Functional Requirements

# FEATURE 1: AI MEDICINE INTELLIGENCE SCANNER

**Purpose:** Identify medicines from their packaging and compare them against the current pharmacist-approved medication plan.

### Functional requirements

**FR-01: Camera-based medicine scanning**
- Open the device camera.
- Capture one or multiple medicine packages.
- Allow users to retake unclear images.
- Upload captured images for processing.

**FR-02: Medicine information extraction**

Use Gemini vision capabilities and OCR to extract:
- Medicine brand name.
- Generic or active ingredient name, when identifiable.
- Strength.
- Dosage form.
- Manufacturer, when visible.
- Expiry date, when visible.
- Barcode or QR information, when available.

**FR-03: Medicine matching**
- Compare extracted information with the approved medication database.
- Match against the patient's current approved plan.
- Display confidence and verification status.
- Flag incomplete or uncertain identification.

**FR-04: Discrepancy detection**
Identify:
- Medicines not included in the current approved plan.
- Potential duplicate active ingredients.
- Old or discontinued plan entries.
- Unknown or unverified medicine packages.
- Unreadable or conflicting package information.

**FR-05: Visual result indicators**

| Indicator | Meaning |
|---|---|
| Green | Identified and matched to current approved plan |
| Red | Identified but not listed in the current approved plan |
| Amber | Unknown, incomplete, or unverified |

Important: Green indicates a plan match, not proof that a medicine is safe to consume. Red and amber results must request pharmacist review rather than instructing patients to discard or stop medicines.

### Expected output

A scan results screen showing:
- Medicine image.
- Extracted medicine details.
- Match status.
- Detected discrepancies.
- Pharmacist review status.

---

# FEATURE 2: ADAPTIVE MEDICATION UNDERSTANDING

**Purpose:** Help patients understand medication instructions through visual interactions rather than relying entirely on written text.

### Functional requirements

**FR-06: Visual medication instructions**
- Display medicine images.
- Show quantity through visual representations.
- Use morning, afternoon, evening, and night icons.
- Use clear visual indicators for the approved schedule.

**FR-07: Interactive medication rehearsal**
- Ask patients to select the medicine associated with a scheduled instruction.
- Ask patients to select the corresponding quantity.
- Ask patients to select the correct time of day.
- Compare responses against the approved medication plan.

**FR-08: Adaptive assistance**
- Detect incorrect selections.
- Provide simpler visual explanations.
- Allow patients to retry.
- Offer pharmacist assistance when repeated confusion occurs.

**FR-09: Caregiver-assisted rehearsal**
- Allow an authorised caregiver to help the patient practise.
- Record whether the rehearsal was completed.
- Display the rehearsal status to the pharmacist.

### Important constraint

The system can simplify how an approved instruction is presented, but it must never independently change the medicine, dosage, or schedule.

---

# FEATURE 3: TAMIL VOICE COMPANION

**Purpose:** Make medication instructions accessible through Tamil audio.

### Functional requirements

**FR-10: Tamil text-to-speech**
- Convert pharmacist-reviewed instructions into Tamil audio.
- Use ElevenLabs text-to-speech.
- Generate separate audio for each medication instruction.

**FR-11: Voice guidance**
- Explain the identified medicine.
- Explain the approved schedule.
- Explain scanner discrepancies in simple language.
- Guide patients through the rehearsal process.

**FR-12: Audio controls**
- Play and pause.
- Replay instructions.
- Replay individual medicine guidance.

**FR-13: Offline audio**
- Cache approved audio files on the device.
- Allow replay without internet connectivity.
- Synchronise updated audio when a new plan is approved.

**FR-14: Assistance**
- Provide a visible help option.
- Notify the pharmacist or caregiver when assistance is requested.

### Important constraint

The voice companion explains approved information. It does not diagnose, prescribe, or independently recommend dosage changes.

---

# FEATURE 4: DOSESHIELD — SHARED MEDICATION SAFETY NETWORK

**Purpose:** Reduce accidental duplicate medication administration caused by poor coordination between family caregivers.

### Functional requirements

**FR-15: Shared caregiver profiles**
- Allow authorised caregivers to join a patient profile.
- Associate every caregiver with an individual account.
- Restrict access to authorised patient records.

**FR-16: Medication administration logging**
- Display the patient's approved medication schedule.
- Allow caregivers to record a scheduled dose as administered.
- Save the caregiver identity and timestamp.
- Distinguish scheduled, recorded, missed, and pending confirmation states.

**FR-17: Duplicate-dose warning**
- Check whether the same scheduled dose has already been recorded.
- Display a warning if another caregiver attempts to record the same scheduled dose.
- Identify the caregiver who recorded the earlier event.

**FR-18: Real-time synchronisation**
- Synchronise caregiver activity between devices.
- Update the medication activity timeline.
- Display pending synchronisation states when offline.

**FR-19: Caregiver activity timeline**
Display:
- Scheduled medication event.
- Caregiver who recorded the event.
- Time of recording.
- Current recording status.
- Duplicate recording attempts.

### Example scenario

A daughter records that the patient's morning medication was administered.

Later, the patient's husband opens the app and attempts to record the same scheduled dose.

DoseShield checks the existing event and displays:

**"This scheduled dose has already been recorded by another caregiver."**

It displays the previous caregiver's name and the recorded time.

### Important safety constraint

DoseShield tracks caregiver-reported events. It cannot independently confirm that a patient swallowed a medicine or prevent someone from administering it outside the application. Missed or unconfirmed entries must not trigger automatic double-dose instructions.

---

# FEATURE 5: PHARMACIST AND PATIENT SAFETY DASHBOARD

**Purpose:** Give pharmacists a centralised interface for medication plan approval, discrepancy review, and patient monitoring.

### Functional requirements

**FR-20: Patient management**
- Create patient profiles.
- View patient medication history.
- Associate authorised caregivers.

**FR-21: Medication plan management**
- Add medicine details.
- Define pharmacist-approved quantities and schedules.
- Update existing plans.
- Maintain plan version history.

**FR-22: Scan discrepancy monitoring**
- View scanned medicine packages.
- Review unmatched medicines.
- Review possible duplicate ingredients.
- Resolve identification uncertainties.

**FR-23: Rehearsal monitoring**
- View rehearsal completion.
- Track incorrect selections.
- Identify patients requiring additional assistance.

**FR-24: DoseShield monitoring**
- View caregiver administration records.
- Identify duplicate recording attempts.
- Review missed or unconfirmed scheduled events.

**FR-25: Safety overview**
Provide a consolidated view of:
- Active patients.
- Pending medication plan approvals.
- Unresolved scan discrepancies.
- Rehearsal assistance requests.
- Caregiver activity.

---

## 4. End-to-End User Workflow

### Workflow A: Pharmacist creates an approved medication plan

1. Pharmacist logs in.
2. Creates or selects a patient profile.
3. Enters the prescribed medication details.
4. Reviews and confirms the medicine information.
5. Approves the medication plan.
6. System saves the approved plan and version.
7. Tamil audio and visual instructions are generated from the approved information.
8. Patient and authorised caregivers receive access.

### Workflow B: Patient scans medicines

1. Patient opens the scanner.
2. Captures medicine package images.
3. Images are sent to the medicine intelligence service.
4. Gemini extracts visible package information.
5. OCR and barcode processing support extraction.
6. Extracted details are matched against the approved plan.
7. Deterministic rules classify the results.
8. Patient sees green, red, or amber status indicators.
9. Uncertain results are sent to the pharmacist dashboard.

### Workflow C: Patient practises understanding

1. Patient opens the visual medication guide.
2. System displays the medicine image.
3. Patient selects the matching medicine.
4. Patient selects the quantity shown in the approved plan.
5. Patient selects the correct time-of-day icon.
6. System checks the selections.
7. Correct response: display successful understanding.
8. Incorrect response: provide simpler visual guidance and allow another attempt.
9. Repeated difficulty: request pharmacist assistance.

### Workflow D: Tamil voice assistance

1. Patient selects a medication instruction.
2. System retrieves its approved Tamil audio.
3. ElevenLabs-generated audio plays.
4. Patient can replay the instruction.
5. Cached audio remains available offline.

### Workflow E: DoseShield caregiver coordination

1. Two authorised caregivers access the same patient profile.
2. Both can view the medication schedule.
3. First caregiver records a scheduled dose as administered.
4. System stores the event with caregiver identity and timestamp.
5. Second caregiver attempts to record the same scheduled dose.
6. Backend checks the scheduled-dose event.
7. System detects an existing record.
8. Duplicate warning appears.
9. Both caregivers can view the shared activity timeline.

### Workflow F: Pharmacist monitoring

1. Pharmacist opens the dashboard.
2. Views scanner results and discrepancies.
3. Reviews patient rehearsal performance.
4. Views caregiver activity.
5. Investigates unresolved issues.
6. Updates and approves a revised plan when clinically appropriate.
7. New approved plan version is synchronised to the patient and caregivers.

---

## 5. Proposed Technical Architecture

### Frontend
- React Native
- TypeScript
- React Navigation for screen navigation.
- NativeWind (optional) or React Native StyleSheet for styling.
- Shared role-based mobile interfaces for patients, caregivers, and pharmacists.
- Camera and local-device storage integration for scanning and offline access.

### Backend
- Python
- FastAPI
- REST APIs consumed by the React Native app
- Pydantic validation
- MongoDB driver/ODM integration (such as PyMongo or Beanie).

### Database and storage
- MongoDB for users, patient profiles, caregiver assignments, medication plans, scan results, rehearsal records, audio-guide metadata, dose events, and assistance requests.
- MongoDB collections use document references for related records and embedded subdocuments where data is naturally grouped.
- Object storage for medicine package images and generated audio; store the resulting file URLs and metadata in MongoDB.
- React Native local device storage for cached medication guides, approved audio, and pending offline actions.
- Use MongoDB indexes and atomic update operations to protect DoseShield dose-event records from duplicate successful submissions.

### AI and external services
- Gemini Vision: medicine package image interpretation and structured extraction.
- OCR: text extraction from medicine packaging.
- Barcode/QR decoder: supplementary identification.
- ElevenLabs: Tamil text-to-speech.
- Verified medicine catalogue: medicine identity matching.

### Suggested architecture

Patient / Caregiver / Pharmacist
↓
React Native Mobile App (TypeScript)
↓
FastAPI Backend (REST APIs)
↓
Authentication and Role Management
↓
┌─────────────────────────────────────────┐
│ Medicine Scanner Service                │
│ Gemini + OCR + Barcode                  │
├─────────────────────────────────────────┤
│ Medication Matching and Rules Engine    │
├─────────────────────────────────────────┤
│ Rehearsal and Adaptive Guidance         │
├─────────────────────────────────────────┤
│ Tamil Voice Generation                  │
│ ElevenLabs                              │
├─────────────────────────────────────────┤
│ DoseShield Event and Duplicate Checker  │
├─────────────────────────────────────────┤
│ Pharmacist Dashboard and Monitoring     │
└─────────────────────────────────────────┘
↓
MongoDB + Image/Audio Object Storage
↓
React Native Local Cache (Offline Guides / Pending Actions)

---

## 6. Database Design (MongoDB)

Dose Rehearsal uses MongoDB as its primary database. Data is organised into collections. Each document has a unique `_id` generated by MongoDB. Related documents can store references to other documents, while small, closely related data can be embedded.

### Users collection
- `_id`
- `name`
- `email`
- `password_hash`
- `role` — patient, caregiver, or pharmacist
- `created_at`

### Patients collection
- `_id`
- `name`
- `age`
- `preferred_language`
- `created_at`

### Caregiver_Assignments collection
- `_id`
- `patient_id` — reference to Patients
- `caregiver_id` — reference to Users
- `permission_level`
- `status`
- `created_at`

### Medication_Plans collection
- `_id`
- `patient_id` — reference to Patients
- `version`
- `approval_status`
- `approved_by` — reference to Users
- `approved_at`
- `medications` — embedded array containing the approved medication entries and their schedules

Each embedded medication entry can contain:
- `medication_id`
- `brand_name`
- `generic_name`
- `strength`
- `dosage_form`
- `approved_quantity`
- `schedule`
- `expiry_date`

### Scan_Results collection
- `_id`
- `patient_id` — reference to Patients
- `image_url`
- `extracted_information`
- `match_status`
- `confidence`
- `reviewed_by` — reference to Users, when reviewed
- `created_at`

### Rehearsal_Records collection
- `_id`
- `patient_id` — reference to Patients
- `plan_id` — reference to Medication_Plans
- `completed_at`
- `correct_attempts`
- `incorrect_attempts`
- `assistance_required`

### Audio_Guides collection
- `_id`
- `medication_id`
- `language`
- `audio_url`
- `plan_version`
- `generated_at`

### Dose_Events collection
- `_id`
- `patient_id` — reference to Patients
- `medication_id`
- `scheduled_instance_id`
- `recorded_by` — reference to Users
- `status`
- `recorded_at`
- `sync_status`

### Assistance_Requests collection
- `_id`
- `patient_id` — reference to Patients
- `requested_by` — reference to Users
- `request_type`
- `status`
- `created_at`

### Important MongoDB indexes and DoseShield rule

- Create a unique index on `Users.email` to prevent duplicate user accounts.
- Index patient references such as `patient_id` and caregiver references such as `caregiver_id` for faster lookups.
- Index `Medication_Plans` by `patient_id`, `approval_status`, and `version` to retrieve the current approved plan efficiently.
- For DoseShield, enforce uniqueness for a successful administration record using a unique compound index on the scheduled-dose identity (for example, `patient_id`, `scheduled_instance_id`, and the successful-record state, implemented with an appropriate partial unique index).
- The backend must perform the duplicate check and write atomically. Do not rely only on a warning in the React Native frontend.
- Use MongoDB transactions when an operation must update multiple documents consistently and the selected MongoDB deployment supports transactions.

The exact document shape and indexes should be finalised during implementation. The database must preserve plan version history and distinguish caregiver-reported administration from verified ingestion.

---

## 7. API Requirements

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | User authentication |
| POST | `/patients` | Create patient |
| GET | `/patients/{id}` | Get patient profile |
| POST | `/medication-plans` | Create medication plan |
| POST | `/medication-plans/{id}/approve` | Approve plan |
| GET | `/patients/{id}/medication-plan` | Get current approved plan |
| POST | `/scanner/scan` | Upload and analyse medicine image |
| GET | `/scanner/results/{id}` | Retrieve scan result |
| POST | `/rehearsal/submit` | Submit rehearsal response |
| GET | `/audio/{medication_id}` | Retrieve approved audio |
| POST | `/dose-events` | Record medication event |
| GET | `/patients/{id}/dose-events` | View caregiver activity |
| POST | `/assistance-requests` | Request pharmacist assistance |
| GET | `/dashboard/overview` | Retrieve dashboard information |

---

## 8. Non-Functional Requirements

### Security
- Role-based access control.
- Secure password storage.
- Authorised caregiver access.
- Encrypted data transmission.
- Audit logs for medication plan changes.
- Protection of patient information.

### Reliability
- Validate all medicine information before approval.
- Handle failed image uploads.
- Prevent duplicate successful dose records through backend validation and MongoDB unique-index enforcement.
- Show offline and pending-sync states.
- Preserve approved plan versions.

### Accessibility
- Tamil language support.
- Large visual controls.
- Simple navigation.
- Audio replay.
- Minimal dependence on written instructions.

### Performance
- Display scan progress.
- Return clear processing errors.
- Cache previously approved guides.
- Keep the core patient workflow usable on mobile devices.

---

## 9. Safety and Validation Rules

1. AI-extracted medicine information is not automatically approved.
2. Only a pharmacist can approve or modify the medication plan.
3. Medicine identity matching must be separated from dosage validation.
4. An unknown medicine must not be labelled safe or unsafe solely from an image.
5. Expiry dates with low OCR confidence require manual review.
6. The visual rehearsal must not modify prescribed quantities or timings.
7. DoseShield records caregiver-reported administration, not independently verified ingestion.
8. Offline dose events must be marked pending until synchronisation.
9. Conflicting offline events must be resolved by the backend and surfaced to caregivers.
10. The app must not recommend taking an extra dose because a previous event is missing.

---

## 10. Hackathon MVP Scope

The full product contains many capabilities. The hackathon version should demonstrate one connected workflow rather than attempting to implement every production feature.

### Must-have features

**1. Scanner**
- Camera or image upload.
- Gemini-based package information extraction.
- Matching against a small sample approved medication plan.
- Green, red, and amber results.

**2. Medication rehearsal**
- Display medicine images.
- Select medicine.
- Select quantity.
- Select time.
- Validate against the approved plan.

**3. Tamil voice**
- Generate Tamil audio using ElevenLabs.
- Play and replay instructions.

**4. DoseShield**
- Two caregiver accounts.
- Shared patient profile.
- Record one scheduled dose.
- Attempt to record the same dose from the second account.
- Display duplicate warning.

**5. Pharmacist dashboard**
- Patient overview.
- Approved medication plan.
- Scan results.
- Rehearsal result.
- Caregiver activity.

### Can be simulated for the demo
- Full hospital integration.
- Large-scale medicine database.
- Production authentication.
- Advanced adaptive learning.
- Automatic pharmacy inventory integration.
- Complete offline conflict resolution.

Any simulated function must be labelled as a prototype or demonstration rather than presented as a production capability.

---

## 11. Success Metrics

| Metric | MVP success criterion |
|---|---|
| Medicine scanning | Demonstrate extraction on sample packages |
| Plan matching | Correctly classify seeded matching and non-matching examples |
| Rehearsal | Validate all three responses against sample plan |
| Tamil audio | Generate and replay one approved instruction |
| DoseShield | Detect an already-recorded scheduled event |
| Dashboard | Display scan, rehearsal, and caregiver information |
| Safety | Prevent unapproved AI output from becoming an approved plan |

---

## 12. Product Vision

Dose Rehearsal aims to make medication management more understandable, accessible, and coordinated.

It combines medicine identification, visual learning, local-language voice guidance, caregiver coordination, and pharmacist oversight in a single platform.

**Core product message:**

"Because medication safety should not depend on memory alone."
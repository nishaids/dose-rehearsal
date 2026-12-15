# Limitations register

Generated from progress.json. File lists identify supporting code or documents. Acceptance checks are pending unless recorded in TEST_RESULTS.md.

## LIM-001 · Single active medication restriction

- **Category** — Clinical safety
- **Original limitation** — Single active medication restriction
- **Proposed solution** — Replace the single-medication architecture with a generalized, professionally reviewed medication-plan model.
- **Priority** — P0
- **Dependencies** — LIM-005
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release. Added duration, weekdays and multiple daily times to the fictional transition comparison. The staff interface compares previous and current lines and displays exercise drafts. Authenticated patient-facing paths validate the stored revision signature and its clinical fields before returning media, handing off a plan or accepting a return.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, server/app.py, server/bundle.py, server/returns.py, server/test_alignment.py, server/test_pack_views.py, server/test_patient.py, apps/workstation/src/TransitionReview.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Multi-medication comparison and exercises remain read-only staff tools. Android issuance still supports one active medication. Independent clinical and cryptographic reviews and physical-device testing remain pending.
- **Blocker** — —
- **Next action** — Extend the transition model to a separately versioned, professionally reviewed multi-medication release contract and verify Android import without weakening v1 compatibility. Keep the training comparison non-issuable until the signed contract and consumer checks pass.
- **Last updated** — 2026-12-15T08:36:36+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-001
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Clinical lead
- **Verification** — {'automated': ['T-GRAPH', 'V4-TRANSITION-INTEGRITY'], 'end_to_end': ['V4-TRANSITION-EDGE'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-002 · Polypharmacy support

- **Category** — Clinical safety
- **Original limitation** — Polypharmacy support
- **Proposed solution** — Support multiple simultaneous medications, with individualized instructions, identities and schedules.
- **Priority** — P1
- **Dependencies** — LIM-001
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx
- **Residual risk** — Verify product evidence, authorized review, device parity and unresolved risks before any release.
- **Blocker** — —
- **Next action** — Verify product evidence, authorized review, device parity and unresolved risks before any release.
- **Last updated** — 2026-12-14T22:13:49+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-002
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Clinical lead
- **Verification** — {'automated': ['T-GRAPH'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-003 · Restricted tablet quantities

- **Category** — Clinical safety
- **Original limitation** — Restricted tablet quantities
- **Proposed solution** — Support clinically confirmed dose quantities using precise, unit-aware data types. Never infer quantities.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx
- **Residual risk** — Verify product evidence, authorized review, device parity and unresolved risks before any release.
- **Blocker** — —
- **Next action** — Verify product evidence, authorized review, device parity and unresolved risks before any release.
- **Last updated** — 2026-12-14T22:13:49+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-003
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Clinical lead
- **Verification** — {'automated': ['T-GRAPH'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-004 · Fractional tablet support

- **Category** — Clinical safety
- **Original limitation** — Fractional tablet support
- **Proposed solution** — Represent explicitly prescribed fractional doses only after verifying formulation suitability through an authorized professional.
- **Priority** — P1
- **Dependencies** — LIM-003, LIM-005
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for fractional tablet support
- **Blocker** — —
- **Next action** — Represent explicitly prescribed fractional doses only after verifying formulation suitability through an authorized professional.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-004
- **Acceptance** — Represent explicitly prescribed fractional doses only after verifying formulation suitability through an authorized professional.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-005 · Medication-strength representation

- **Category** — Clinical safety
- **Original limitation** — Medication-strength representation
- **Proposed solution** — Add structured medication name, active ingredient, brand, formulation, strength, unit, route and verified product identifier.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx
- **Residual risk** — Verify product evidence, authorized review, device parity and unresolved risks before any release.
- **Blocker** — —
- **Next action** — Verify product evidence, authorized review, device parity and unresolved risks before any release.
- **Last updated** — 2026-12-14T22:13:49+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-005
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Clinical lead
- **Verification** — {'automated': ['T-GRAPH'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-006 · Restricted timing periods

- **Category** — Clinical safety
- **Original limitation** — Restricted timing periods
- **Proposed solution** — Support configurable day periods and explicit administration times.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Morning or evening plus optional IST reminder.
- **Modified files** — server/domain.py
- **Tests** — —
- **Evidence** — server/domain.py
- **Residual risk** — Full acceptance outstanding for restricted timing periods
- **Blocker** — —
- **Next action** — Support configurable day periods and explicit administration times.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-006
- **Acceptance** — Support configurable day periods and explicit administration times.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-007 · Multiple daily administrations

- **Category** — Clinical safety
- **Original limitation** — Multiple daily administrations
- **Proposed solution** — Implement multiple independently verified administration events per medication.
- **Priority** — P1
- **Dependencies** — LIM-006
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for multiple daily administrations
- **Blocker** — —
- **Next action** — Implement multiple independently verified administration events per medication.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-007
- **Acceptance** — Implement multiple independently verified administration events per medication.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-008 · As-needed medication representation

- **Category** — Clinical safety
- **Original limitation** — As-needed medication representation
- **Proposed solution** — Support explicitly prescribed conditional instructions, maximum limits and escalation requirements. Never autonomously determine when a patient needs medication.
- **Priority** — P2
- **Dependencies** — LIM-007
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for as-needed medication representation
- **Blocker** — —
- **Next action** — Support explicitly prescribed conditional instructions, maximum limits and escalation requirements. Never autonomously determine when a patient needs medication.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-008
- **Acceptance** — Support explicitly prescribed conditional instructions, maximum limits and escalation requirements. Never autonomously determine when a patient needs medication.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-009 · Tapering schedules

- **Category** — Clinical safety
- **Original limitation** — Tapering schedules
- **Proposed solution** — Represent prescriber-authored staged dosage schedules. Never generate tapering recommendations independently.
- **Priority** — P2
- **Dependencies** — LIM-007
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for tapering schedules
- **Blocker** — —
- **Next action** — Represent prescriber-authored staged dosage schedules. Never generate tapering recommendations independently.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-009
- **Acceptance** — Represent prescriber-authored staged dosage schedules. Never generate tapering recommendations independently.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-010 · Alternate-day and weekly schedules

- **Category** — Clinical safety
- **Original limitation** — Alternate-day and weekly schedules
- **Proposed solution** — Implement a validated recurrence engine that handles calendar exceptions and schedule changes.
- **Priority** — P2
- **Dependencies** — LIM-007
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for alternate-day and weekly schedules
- **Blocker** — —
- **Next action** — Implement a validated recurrence engine that handles calendar exceptions and schedule changes.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-010
- **Acceptance** — Implement a validated recurrence engine that handles calendar exceptions and schedule changes.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-011 · Liquid medication support

- **Category** — Clinical safety
- **Original limitation** — Liquid medication support
- **Proposed solution** — Represent liquid volumes and concentrations separately. Include professionally approved measuring-device visuals.
- **Priority** — P2
- **Dependencies** — LIM-003
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for liquid medication support
- **Blocker** — —
- **Next action** — Represent liquid volumes and concentrations separately. Include professionally approved measuring-device visuals.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-011
- **Acceptance** — Represent liquid volumes and concentrations separately. Include professionally approved measuring-device visuals.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-012 · Multiple administration routes

- **Category** — Clinical safety
- **Original limitation** — Multiple administration routes
- **Proposed solution** — Develop an extensible route-specific instruction framework for tablets, liquids, inhalers, injections, eye drops and other formulations. Keep high-risk routes disabled until separately validated.
- **Priority** — P2
- **Dependencies** — LIM-005
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for multiple administration routes
- **Blocker** — —
- **Next action** — Develop an extensible route-specific instruction framework for tablets, liquids, inhalers, injections, eye drops and other formulations. Keep high-risk routes disabled until separately validated.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-012
- **Acceptance** — Develop an extensible route-specific instruction framework for tablets, liquids, inhalers, injections, eye drops and other formulations. Keep high-risk routes disabled until separately validated.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-013 · Drug-interaction verification

- **Category** — Clinical safety
- **Original limitation** — Drug-interaction verification
- **Proposed solution** — Integrate an authorized, clinically validated interaction reference where available. Present evidence to qualified reviewers rather than generating unsupported medical recommendations. If a reliable data source is unavailable, mark verification as unavailable.
- **Priority** — P0
- **Dependencies** — LIM-005
- **Status** — BLOCKED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for drug-interaction verification
- **Blocker** — BLK-003
- **Next action** — Integrate an authorized, clinically validated interaction reference where available. Present evidence to qualified reviewers rather than generating unsupported medical recommendations. If a reliable data source is unavailable, mark verification as unavailable.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-013
- **Acceptance** — Integrate an authorized, clinically validated interaction reference where available. Present evidence to qualified reviewers rather than generating unsupported medical recommendations. If a reliable data source is unavailable, mark verification as unavailable.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-014 · Allergy safety checks

- **Category** — Clinical safety
- **Original limitation** — Allergy safety checks
- **Proposed solution** — Support consented allergy information and professional review of potential conflicts.
- **Priority** — P2
- **Dependencies** — LIM-094
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for allergy safety checks
- **Blocker** — —
- **Next action** — Support consented allergy information and professional review of potential conflicts.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-014
- **Acceptance** — Support consented allergy information and professional review of potential conflicts.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-015 · Duplicate therapeutic ingredient checks

- **Category** — Clinical safety
- **Original limitation** — Duplicate therapeutic ingredient checks
- **Proposed solution** — Normalize drug identities and flag potential duplicate active ingredients for pharmacist review.
- **Priority** — P2
- **Dependencies** — LIM-005
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx
- **Residual risk** — Verify product evidence, authorized review, device parity and unresolved risks before any release.
- **Blocker** — —
- **Next action** — Verify product evidence, authorized review, device parity and unresolved risks before any release.
- **Last updated** — 2026-12-14T22:13:49+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-015
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Clinical lead
- **Verification** — {'automated': ['T-GRAPH'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-016 · Missed-dose and extra-dose handling

- **Category** — Clinical safety
- **Original limitation** — Missed-dose and extra-dose handling
- **Proposed solution** — Provide medication-specific, professionally approved instructions or direct the patient to appropriate medical assistance. Never generate universal dosing advice.
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for missed-dose and extra-dose handling
- **Blocker** — —
- **Next action** — Provide medication-specific, professionally approved instructions or direct the patient to appropriate medical assistance. Never generate universal dosing advice.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-016
- **Acceptance** — Provide medication-specific, professionally approved instructions or direct the patient to appropriate medical assistance. Never generate universal dosing advice.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-017 · Adverse-reaction escalation

- **Category** — Clinical safety
- **Original limitation** — Adverse-reaction escalation
- **Proposed solution** — Implement accessible emergency and non-emergency help pathways with locally verified contact information and professional review.
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for adverse-reaction escalation
- **Blocker** — —
- **Next action** — Implement accessible emergency and non-emergency help pathways with locally verified contact information and professional review.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-017
- **Acceptance** — Implement accessible emergency and non-emergency help pathways with locally verified contact information and professional review.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-018 · Expiration and storage verification

- **Category** — Clinical safety
- **Original limitation** — Expiration and storage verification
- **Proposed solution** — Support verified expiry information, batch details, damaged-pack reporting and approved storage instructions.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — No implementation identified for this requirement. Added two-sided replacement capture with image bounds, metadata stripping, fictional identifier check, batch and expiry, label review, quarantine, and an enforced paired-view requirement after capture. Rechecked both digests before issuance and handoff. Browser rehearsal uses revision images and blocks withdrawn, superseded and unverified media.
- **Modified files** — server/app.py, server/product.py, server/bundle.py, server/pack_capture.py, server/test_pack_views.py, apps/workstation/src/PackViews.tsx, apps/workstation/src/Counter.tsx, apps/workstation/src/Practice.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — —
- **Evidence** — docs/transformation/TEST_RESULTS.md
- **Residual risk** — No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.
- **Blocker** — —
- **Next action** — Extend the review graph with typed course windows and recurrence, deterministic exercises and a staff comparison workflow. Keep unsupported lines outside the single-line Android signer.
- **Last updated** — 2026-12-15T07:28:15+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-018
- **Acceptance** — Support verified expiry information, batch details, damaged-pack reporting and approved storage instructions.
- **Human approval** — Clinical lead
- **Verification** — {'automated': ['V4-PACK-INTEGRITY'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-019 · Multiple medication changes

- **Category** — Clinical safety
- **Original limitation** — Multiple medication changes
- **Proposed solution** — Represent started, continued, modified, suspended, replaced and discontinued medicines within the same treatment plan.
- **Priority** — P0
- **Dependencies** — LIM-001
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release. Added duration, weekdays and multiple daily times to the fictional transition comparison. The staff interface compares previous and current lines and displays exercise drafts. Authenticated patient-facing paths validate the stored revision signature and its clinical fields before returning media, handing off a plan or accepting a return.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, server/app.py, server/bundle.py, server/returns.py, server/test_alignment.py, server/test_pack_views.py, server/test_patient.py, apps/workstation/src/TransitionReview.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Multi-medication comparison and exercises remain read-only staff tools. Android issuance still supports one active medication. Independent clinical and cryptographic reviews and physical-device testing remain pending.
- **Blocker** — —
- **Next action** — Extend the transition model to a separately versioned, professionally reviewed multi-medication release contract and verify Android import without weakening v1 compatibility. Keep the training comparison non-issuable until the signed contract and consumer checks pass.
- **Last updated** — 2026-12-15T08:36:36+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-019
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Clinical lead
- **Verification** — {'automated': ['T-GRAPH', 'V4-TRANSITION-INTEGRITY'], 'end_to_end': ['V4-TRANSITION-EDGE'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-020 · Specialized populations

- **Category** — Clinical safety
- **Original limitation** — Specialized populations
- **Proposed solution** — Add extensible support for pediatric, pregnancy-related, geriatric and other specialized workflows, but disable unsupported clinical use until independently validated.
- **Priority** — P2
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for specialized populations
- **Blocker** — —
- **Next action** — Add extensible support for pediatric, pregnancy-related, geriatric and other specialized workflows, but disable unsupported clinical use until independently validated.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-LIM-020
- **Acceptance** — Add extensible support for pediatric, pregnancy-related, geriatric and other specialized workflows, but disable unsupported clinical use until independently validated.
- **Human approval** — Clinical lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-021 · Keyword-based extraction

- **Category** — AI and OCR
- **Original limitation** — Keyword-based extraction
- **Proposed solution** — Retain the deterministic baseline and build a hybrid extraction pipeline combining OCR, structured parsing, semantic extraction and deterministic validation.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Keyword spans and separate fixture OCR. Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.
- **Modified files** — server/domain.py, ml/dataset.py, scripts/tracking.py, scripts/release_scope.py, server/app.py, server/professionals.py, server/documents.py, server/scan_worker.py, server/test_prediction_guard.py, server/test_completeness.py, server/test_documents.py, ml/inference.py, requirements.lock, apps/workstation/browser-test.mjs, apps/workstation/src/Counter.tsx, apps/workstation/src/DocumentReview.tsx, apps/workstation/src/staff.css
- **Tests** — —
- **Evidence** — server/domain.py, ml/dataset.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Blocker** — —
- **Next action** — Bind paired fictional package photographs and expiry to the signed media and prevent stale browser replay. Verify tampering, wrong code and quarantine in a disposable clinic.
- **Last updated** — 2026-12-15T07:24:56+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py, ml/dataset.py
- **Required test** — AT-LIM-021
- **Acceptance** — Retain the deterministic baseline and build a hybrid extraction pipeline combining OCR, structured parsing, semantic extraction and deterministic validation.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': ['V4-ALIGN'], 'end_to_end': ['V4-EDGE-DOCUMENT'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-022 · Small dataset

- **Category** — AI and OCR
- **Original limitation** — Small dataset
- **Proposed solution** — Create a reproducible data-generation and validation pipeline, with staged targets of 1,000, 5,000 and 10,000 diverse synthetic examples where useful. Quality and independent evaluation must take precedence over dataset size.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Seeded training and frozen evaluation generation at prototype scale.
- **Modified files** — ml/dataset.py
- **Tests** — —
- **Evidence** — ml/dataset.py
- **Residual risk** — Full acceptance outstanding for small dataset
- **Blocker** — —
- **Next action** — Create a reproducible data-generation and validation pipeline, with staged targets of 1,000, 5,000 and 10,000 diverse synthetic examples where useful. Quality and independent evaluation must take precedence over dataset size.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — ml/dataset.py
- **Required test** — AT-LIM-022
- **Acceptance** — Create a reproducible data-generation and validation pipeline, with staged targets of 1,000, 5,000 and 10,000 diverse synthetic examples where useful. Quality and independent evaluation must take precedence over dataset size.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-023 · Limited clinical combinations

- **Category** — AI and OCR
- **Original limitation** — Limited clinical combinations
- **Proposed solution** — Expand medication-instruction combinations across schedules, strengths, quantities, routes, omissions, contradictions and unsupported cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Limited synthetic variation with deliberate omissions.
- **Modified files** — server/domain.py, ml/dataset.py
- **Tests** — —
- **Evidence** — server/domain.py, ml/dataset.py
- **Residual risk** — Full acceptance outstanding for limited clinical combinations
- **Blocker** — —
- **Next action** — Expand medication-instruction combinations across schedules, strengths, quantities, routes, omissions, contradictions and unsupported cases.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/domain.py, ml/dataset.py
- **Required test** — AT-LIM-023
- **Acceptance** — Expand medication-instruction combinations across schedules, strengths, quantities, routes, omissions, contradictions and unsupported cases.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-024 · Template dependence

- **Category** — AI and OCR
- **Original limitation** — Template dependence
- **Proposed solution** — Include genuinely independent paraphrases, diverse layouts, spelling variations and controlled document degradation.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Semantic split within template families.
- **Modified files** — ml/dataset.py
- **Tests** — —
- **Evidence** — ml/dataset.py
- **Residual risk** — Full acceptance outstanding for template dependence
- **Blocker** — —
- **Next action** — Include genuinely independent paraphrases, diverse layouts, spelling variations and controlled document degradation.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — ml/dataset.py
- **Required test** — AT-LIM-024
- **Acceptance** — Include genuinely independent paraphrases, diverse layouts, spelling variations and controlled document degradation.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-025 · Unreviewed dataset labels

- **Category** — AI and OCR
- **Original limitation** — Unreviewed dataset labels
- **Proposed solution** — Create a label-review workspace with independent expert review status, disagreement resolution, dataset versioning and provenance.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Scripted consistency audit only.
- **Modified files** — ml/audit_labels.py
- **Tests** — —
- **Evidence** — ml/audit_labels.py
- **Residual risk** — Full acceptance outstanding for unreviewed dataset labels
- **Blocker** — BLK-002
- **Next action** — Create a label-review workspace with independent expert review status, disagreement resolution, dataset versioning and provenance.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — ml/audit_labels.py
- **Required test** — AT-LIM-025
- **Acceptance** — Create a label-review workspace with independent expert review status, disagreement resolution, dataset versioning and provenance.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-026 · Inactive adapted model

- **Category** — AI and OCR
- **Original limitation** — Inactive adapted model
- **Proposed solution** — Implement a controlled inference adapter for an authorized and available fine-tuned checkpoint. Do not activate it as the primary extractor until it passes release criteria.
- **Priority** — P1
- **Dependencies** — LIM-025
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Opt-in hosted inference adapter, checkpoint not evaluated. Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.
- **Modified files** — ml/inference.py, scripts/tracking.py, scripts/release_scope.py, server/app.py, server/domain.py, server/professionals.py, server/documents.py, server/scan_worker.py, server/test_prediction_guard.py, server/test_completeness.py, server/test_documents.py, requirements.lock, apps/workstation/browser-test.mjs, apps/workstation/src/Counter.tsx, apps/workstation/src/DocumentReview.tsx, apps/workstation/src/staff.css
- **Tests** — —
- **Evidence** — ml/inference.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Blocker** — BLK-004
- **Next action** — Bind paired fictional package photographs and expiry to the signed media and prevent stale browser replay. Verify tampering, wrong code and quarantine in a disposable clinic.
- **Last updated** — 2026-12-15T07:24:56+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — ml/inference.py
- **Required test** — AT-LIM-026
- **Acceptance** — Implement a controlled inference adapter for an authorized and available fine-tuned checkpoint. Do not activate it as the primary extractor until it passes release criteria.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': ['V4-ALIGN'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-027 · Missing model comparison

- **Category** — AI and OCR
- **Original limitation** — Missing model comparison
- **Proposed solution** — Evaluate the deterministic baseline, base model, adapted model and hybrid approach on the same frozen independent test set.
- **Priority** — P1
- **Dependencies** — LIM-026, LIM-034
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Frozen baseline and comparison code, no hosted scores. Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.
- **Modified files** — ml/inference.py, ml/evaluation.json, scripts/tracking.py, scripts/release_scope.py, server/app.py, server/domain.py, server/professionals.py, server/documents.py, server/scan_worker.py, server/test_prediction_guard.py, server/test_completeness.py, server/test_documents.py, requirements.lock, apps/workstation/browser-test.mjs, apps/workstation/src/Counter.tsx, apps/workstation/src/DocumentReview.tsx, apps/workstation/src/staff.css
- **Tests** — —
- **Evidence** — ml/inference.py, ml/evaluation.json, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Blocker** — BLK-004
- **Next action** — Bind paired fictional package photographs and expiry to the signed media and prevent stale browser replay. Verify tampering, wrong code and quarantine in a disposable clinic.
- **Last updated** — 2026-12-15T07:24:56+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — ml/inference.py, ml/evaluation.json
- **Required test** — AT-LIM-027
- **Acceptance** — Evaluate the deterministic baseline, base model, adapted model and hybrid approach on the same frozen independent test set.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-028 · Unknown real-world accuracy

- **Category** — AI and OCR
- **Original limitation** — Unknown real-world accuracy
- **Proposed solution** — Implement an evaluation framework for independently reviewed and appropriately de-identified clinical documents. If no authorized dataset is available, document the requirement instead of fabricating one.
- **Priority** — P2
- **Dependencies** — —
- **Status** — BLOCKED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for unknown real-world accuracy
- **Blocker** — BLK-002
- **Next action** — Implement an evaluation framework for independently reviewed and appropriately de-identified clinical documents. If no authorized dataset is available, document the requirement instead of fabricating one.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py, ml/dataset.py
- **Required test** — AT-LIM-028
- **Acceptance** — Implement an evaluation framework for independently reviewed and appropriately de-identified clinical documents. If no authorized dataset is available, document the requirement instead of fabricating one.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-029 · Handwriting recognition

- **Category** — AI and OCR
- **Original limitation** — Handwriting recognition
- **Proposed solution** — Introduce a handwriting-recognition research pathway with explicit uncertainty handling and mandatory manual verification.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — A handwriting fixture routes to manual clarification.
- **Modified files** — server/operations.py
- **Tests** — —
- **Evidence** — server/operations.py
- **Residual risk** — Full acceptance outstanding for handwriting recognition
- **Blocker** — —
- **Next action** — Introduce a handwriting-recognition research pathway with explicit uncertainty handling and mandatory manual verification.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/operations.py
- **Required test** — AT-LIM-029
- **Acceptance** — Introduce a handwriting-recognition research pathway with explicit uncertainty handling and mandatory manual verification.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-030 · Fixture-only OCR

- **Category** — AI and OCR
- **Original limitation** — Fixture-only OCR
- **Proposed solution** — Implement a secure prescription upload pipeline for supported image formats and PDFs.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Only whitelisted fixture names reach OCR. Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.
- **Modified files** — server/operations.py, scripts/tracking.py, scripts/release_scope.py, server/app.py, server/domain.py, server/professionals.py, server/documents.py, server/scan_worker.py, server/test_prediction_guard.py, server/test_completeness.py, server/test_documents.py, ml/inference.py, requirements.lock, apps/workstation/browser-test.mjs, apps/workstation/src/Counter.tsx, apps/workstation/src/DocumentReview.tsx, apps/workstation/src/staff.css
- **Tests** — —
- **Evidence** — server/operations.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Blocker** — —
- **Next action** — Bind paired fictional package photographs and expiry to the signed media and prevent stale browser replay. Verify tampering, wrong code and quarantine in a disposable clinic.
- **Last updated** — 2026-12-15T07:24:56+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/operations.py
- **Required test** — AT-LIM-030
- **Acceptance** — Implement a secure prescription upload pipeline for supported image formats and PDFs.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': ['V4-OCR'], 'end_to_end': ['V4-EDGE-DOCUMENT'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-031 · Single-line English OCR

- **Category** — AI and OCR
- **Original limitation** — Single-line English OCR
- **Proposed solution** — Support document-layout analysis, multi-line extraction and verified language packs.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Single-line English Tesseract. Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.
- **Modified files** — server/operations.py, scripts/tracking.py, scripts/release_scope.py, server/app.py, server/domain.py, server/professionals.py, server/documents.py, server/scan_worker.py, server/test_prediction_guard.py, server/test_completeness.py, server/test_documents.py, ml/inference.py, requirements.lock, apps/workstation/browser-test.mjs, apps/workstation/src/Counter.tsx, apps/workstation/src/DocumentReview.tsx, apps/workstation/src/staff.css
- **Tests** — —
- **Evidence** — server/operations.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Blocker** — —
- **Next action** — Bind paired fictional package photographs and expiry to the signed media and prevent stale browser replay. Verify tampering, wrong code and quarantine in a disposable clinic.
- **Last updated** — 2026-12-15T07:24:56+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/operations.py
- **Required test** — AT-LIM-031
- **Acceptance** — Support document-layout analysis, multi-line extraction and verified language packs.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': ['V4-OCR'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-032 · Limited Tanglish

- **Category** — AI and OCR
- **Original limitation** — Limited Tanglish
- **Proposed solution** — Expand validated language variation coverage while preserving source evidence.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Limited Tanglish regex patterns.
- **Modified files** — server/domain.py, ml/dataset.py
- **Tests** — —
- **Evidence** — server/domain.py, ml/dataset.py
- **Residual risk** — Full acceptance outstanding for limited tanglish
- **Blocker** — —
- **Next action** — Expand validated language variation coverage while preserving source evidence.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/domain.py, ml/dataset.py
- **Required test** — AT-LIM-032
- **Acceptance** — Expand validated language variation coverage while preserving source evidence.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-033 · Clinical abbreviation handling

- **Category** — AI and OCR
- **Original limitation** — Clinical abbreviation handling
- **Proposed solution** — Introduce an approved abbreviation dictionary and detect ambiguous abbreviations that require clarification.
- **Priority** — P1
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for clinical abbreviation handling
- **Blocker** — —
- **Next action** — Introduce an approved abbreviation dictionary and detect ambiguous abbreviations that require clarification.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py, ml/dataset.py
- **Required test** — AT-LIM-033
- **Acceptance** — Introduce an approved abbreviation dictionary and detect ambiguous abbreviations that require clarification.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-034 · Missing external evaluation

- **Category** — AI and OCR
- **Original limitation** — Missing external evaluation
- **Proposed solution** — Create separate document-level and scenario-level evaluation datasets that prevent leakage between training and testing.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Frozen semantic holdout, no independent clinical evaluation.
- **Modified files** — ml/evaluation.json
- **Tests** — —
- **Evidence** — ml/evaluation.json
- **Residual risk** — Full acceptance outstanding for missing external evaluation
- **Blocker** — —
- **Next action** — Create separate document-level and scenario-level evaluation datasets that prevent leakage between training and testing.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — ml/evaluation.json
- **Required test** — AT-LIM-034
- **Acceptance** — Create separate document-level and scenario-level evaluation datasets that prevent leakage between training and testing.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-035 · Limited Gemini testing

- **Category** — AI and OCR
- **Original limitation** — Limited Gemini testing
- **Proposed solution** — Build a reproducible image-quality benchmark across blur, glare, shadows, rotation, occlusion, compression and damaged labels.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — One staged blur and retake pair with saved Gemini results.
- **Modified files** — server/providers.py
- **Tests** — —
- **Evidence** — server/providers.py
- **Residual risk** — Full acceptance outstanding for limited gemini testing
- **Blocker** — —
- **Next action** — Build a reproducible image-quality benchmark across blur, glare, shadows, rotation, occlusion, compression and damaged labels.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/providers.py
- **Required test** — AT-LIM-035
- **Acceptance** — Build a reproducible image-quality benchmark across blur, glare, shadows, rotation, occlusion, compression and damaged labels.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-036 · Image-quality versus medication identity

- **Category** — AI and OCR
- **Original limitation** — Image-quality versus medication identity
- **Proposed solution** — Strictly separate photo-quality assessment from product identity verification. Never allow Gemini or another vision model to independently authorize medication identity.
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Photo outputs are quality-only. Extra fields fail validation. A synthetic job claiming product identity cannot update, bind or sign the draft.
- **Modified files** — server/providers.py, server/operations.py, server/bundle.py, server/test_safety.py
- **Tests** — T-SAFE-1
- **Evidence** — server/test_safety.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Human identity checks remain a separate requirement under LIM-040.
- **Blocker** — —
- **Next action** — Human identity checks remain a separate requirement under LIM-040.
- **Last updated** — 2026-12-14T22:12:52+05:30
- **Responsible agent** — Codex
- **Commit** — c767e11f5806b9682246dfadfe965f41d2a56ccb
- **Expected files** — server/providers.py, server/bundle.py
- **Required test** — AT-LIM-036
- **Acceptance** — Strictly separate photo-quality assessment from product identity verification. Never allow Gemini or another vision model to independently authorize medication identity.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': ['T-SAFE-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-037 · Missing confidence calibration

- **Category** — AI and OCR
- **Original limitation** — Missing confidence calibration
- **Proposed solution** — Implement field-level uncertainty, abstention thresholds, evidence coverage and calibrated evaluation where appropriate.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — OCR confidence cutoff and missing-field flags only.
- **Modified files** — server/domain.py, ml/dataset.py
- **Tests** — —
- **Evidence** — server/domain.py, ml/dataset.py
- **Residual risk** — Full acceptance outstanding for missing confidence calibration
- **Blocker** — —
- **Next action** — Implement field-level uncertainty, abstention thresholds, evidence coverage and calibrated evaluation where appropriate.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/domain.py, ml/dataset.py
- **Required test** — AT-LIM-037
- **Acceptance** — Implement field-level uncertainty, abstention thresholds, evidence coverage and calibrated evaluation where appropriate.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-038 · Missing adversarial testing

- **Category** — AI and OCR
- **Original limitation** — Missing adversarial testing
- **Proposed solution** — Test prompt injection, misleading documents, contradictory notes, malicious uploads, false confidence, missing units and ambiguous medication changes.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Unsupported instructions and conflicts covered in part.
- **Modified files** — server/test_acceptance.py
- **Tests** — —
- **Evidence** — server/test_acceptance.py
- **Residual risk** — Full acceptance outstanding for missing adversarial testing
- **Blocker** — —
- **Next action** — Test prompt injection, misleading documents, contradictory notes, malicious uploads, false confidence, missing units and ambiguous medication changes.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/test_acceptance.py
- **Required test** — AT-LIM-038
- **Acceptance** — Test prompt injection, misleading documents, contradictory notes, malicious uploads, false confidence, missing units and ambiguous medication changes.
- **Human approval** — Clinical data reviewer
- **Verification** — {'automated': ['T3-PRODUCT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-039 · Fixed synthetic medication images

- **Category** — Medication identification
- **Original limitation** — Fixed synthetic medication images
- **Proposed solution** — Implement actual medication-pack photography and verified product-image management.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Synthetic renders and staged images only. Added two-sided replacement capture with image bounds, metadata stripping, fictional identifier check, batch and expiry, label review, quarantine, and an enforced paired-view requirement after capture. Rechecked both digests before issuance and handoff. Browser rehearsal uses revision images and blocks withdrawn, superseded and unverified media.
- **Modified files** — server/bundle.py, apps/workstation/src/Counter.tsx, server/app.py, server/product.py, server/pack_capture.py, server/test_pack_views.py, apps/workstation/src/PackViews.tsx, apps/workstation/src/Practice.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — —
- **Evidence** — server/bundle.py, apps/workstation/src/Counter.tsx, docs/transformation/TEST_RESULTS.md
- **Residual risk** — No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.
- **Blocker** — BLK-003
- **Next action** — Extend the review graph with typed course windows and recurrence, deterministic exercises and a staff comparison workflow. Keep unsupported lines outside the single-line Android signer.
- **Last updated** — 2026-12-15T07:28:15+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/bundle.py, apps/workstation/src/Counter.tsx
- **Required test** — AT-LIM-039
- **Acceptance** — Implement actual medication-pack photography and verified product-image management.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': ['V4-PACK-INTEGRITY'], 'end_to_end': ['V4-EDGE-PACK'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-040 · Physical-to-digital identity gap

- **Category** — Medication identification
- **Original limitation** — Physical-to-digital identity gap
- **Proposed solution** — Bind each professionally verified physical product to its digital medication-plan identity.
- **Priority** — P0
- **Dependencies** — LIM-005, LIM-039
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release. Added two-sided replacement capture with image bounds, metadata stripping, fictional identifier check, batch and expiry, label review, quarantine, and an enforced paired-view requirement after capture. Rechecked both digests before issuance and handoff. Browser rehearsal uses revision images and blocks withdrawn, superseded and unverified media.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, server/app.py, server/product.py, server/bundle.py, server/pack_capture.py, server/test_pack_views.py, apps/workstation/src/PackViews.tsx, apps/workstation/src/Practice.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, docs/transformation/TEST_RESULTS.md
- **Residual risk** — No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.
- **Blocker** — BLK-003
- **Next action** — Extend the review graph with typed course windows and recurrence, deterministic exercises and a staff comparison workflow. Keep unsupported lines outside the single-line Android signer.
- **Last updated** — 2026-12-15T07:28:15+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-040
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': ['T-GRAPH', 'V4-PACK-INTEGRITY'], 'end_to_end': ['V4-EDGE-PACK'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-041 · Missing barcode support

- **Category** — Medication identification
- **Original limitation** — Missing barcode support
- **Proposed solution** — Support barcode, QR and compatible standardized identifiers as supplementary verification mechanisms.
- **Priority** — P1
- **Dependencies** — LIM-040
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for missing barcode support
- **Blocker** — —
- **Next action** — Support barcode, QR and compatible standardized identifiers as supplementary verification mechanisms.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/bundle.py, apps/workstation/src/Counter.tsx
- **Required test** — AT-LIM-041
- **Acceptance** — Support barcode, QR and compatible standardized identifiers as supplementary verification mechanisms.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-042 · Similar packaging with different strengths

- **Category** — Medication identification
- **Original limitation** — Similar packaging with different strengths
- **Proposed solution** — Require medication strength verification and highlight look-alike packaging risks.
- **Priority** — P0
- **Dependencies** — LIM-040
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release. Added two-sided replacement capture with image bounds, metadata stripping, fictional identifier check, batch and expiry, label review, quarantine, and an enforced paired-view requirement after capture. Rechecked both digests before issuance and handoff. Browser rehearsal uses revision images and blocks withdrawn, superseded and unverified media.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, server/app.py, server/product.py, server/bundle.py, server/pack_capture.py, server/test_pack_views.py, apps/workstation/src/PackViews.tsx, apps/workstation/src/Practice.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, docs/transformation/TEST_RESULTS.md
- **Residual risk** — No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.
- **Blocker** — —
- **Next action** — Extend the review graph with typed course windows and recurrence, deterministic exercises and a staff comparison workflow. Keep unsupported lines outside the single-line Android signer.
- **Last updated** — 2026-12-15T07:28:15+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-042
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': ['T3-PRODUCT-1', 'V4-PACK-INTEGRITY'], 'end_to_end': ['V4-EDGE-PACK'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-043 · Brand and packaging changes

- **Category** — Medication identification
- **Original limitation** — Brand and packaging changes
- **Proposed solution** — Invalidate or flag obsolete pack-image mappings when the dispensed product changes.
- **Priority** — P1
- **Dependencies** — LIM-040
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for brand and packaging changes
- **Blocker** — —
- **Next action** — Invalidate or flag obsolete pack-image mappings when the dispensed product changes.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/bundle.py, apps/workstation/src/Counter.tsx
- **Required test** — AT-LIM-043
- **Acceptance** — Invalidate or flag obsolete pack-image mappings when the dispensed product changes.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-044 · Loose tablets

- **Category** — Medication identification
- **Original limitation** — Loose tablets
- **Proposed solution** — Do not identify loose medicines solely from appearance. Provide an uncertainty and pharmacist-assistance pathway.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Silent uncertainty route, no pill identification.
- **Modified files** — apps/workstation/src/Practice.tsx
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx
- **Residual risk** — Full acceptance outstanding for loose tablets
- **Blocker** — —
- **Next action** — Do not identify loose medicines solely from appearance. Provide an uncertainty and pharmacist-assistance pathway.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx
- **Required test** — AT-LIM-044
- **Acceptance** — Do not identify loose medicines solely from appearance. Provide an uncertainty and pharmacist-assistance pathway.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-045 · Damaged or obscured markings

- **Category** — Medication identification
- **Original limitation** — Damaged or obscured markings
- **Proposed solution** — Detect unusable images and support guided retakes or manual verification.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Blur and retake checks on controlled fixtures.
- **Modified files** — server/providers.py
- **Tests** — —
- **Evidence** — server/providers.py
- **Residual risk** — Full acceptance outstanding for damaged or obscured markings
- **Blocker** — —
- **Next action** — Detect unusable images and support guided retakes or manual verification.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/providers.py
- **Required test** — AT-LIM-045
- **Acceptance** — Detect unusable images and support guided retakes or manual verification.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-046 · Nonstandard circle and stripe symbols

- **Category** — Medication identification
- **Original limitation** — Nonstandard circle and stripe symbols
- **Proposed solution** — Convert symbols into supplementary, high-contrast accessibility cues associated with verified products. Never use symbols as the only medication identifier.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Two redundant shape and colour cues on the demo cartons.
- **Modified files** — apps/workstation/src/Practice.tsx
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx
- **Residual risk** — Full acceptance outstanding for nonstandard circle and stripe symbols
- **Blocker** — —
- **Next action** — Convert symbols into supplementary, high-contrast accessibility cues associated with verified products. Never use symbols as the only medication identifier.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx
- **Required test** — AT-LIM-046
- **Acceptance** — Convert symbols into supplementary, high-contrast accessibility cues associated with verified products. Never use symbols as the only medication identifier.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-047 · Dispensing verification

- **Category** — Medication identification
- **Original limitation** — Dispensing verification
- **Proposed solution** — Create a pharmacist-facing dispensing checklist covering product identity, strength, formulation and approved instructions.
- **Priority** — P0
- **Dependencies** — LIM-040
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Typed review-only transition comparison with explicit source hashes, product identity, schedules, pack revision checks and possible duplicate flags. No clinical release. Added two-sided replacement capture with image bounds, metadata stripping, fictional identifier check, batch and expiry, label review, quarantine, and an enforced paired-view requirement after capture. Rechecked both digests before issuance and handoff. Browser rehearsal uses revision images and blocks withdrawn, superseded and unverified media.
- **Modified files** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, server/app.py, server/product.py, server/bundle.py, server/pack_capture.py, server/test_pack_views.py, apps/workstation/src/PackViews.tsx, apps/workstation/src/Practice.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — T-GRAPH
- **Evidence** — server/transitions.py, contracts/transition-v2.schema.json, server/test_transitions.py, fixtures/synthetic/transitions.json, server/operations.py, apps/workstation/src/Counter.tsx, docs/transformation/TEST_RESULTS.md
- **Residual risk** — No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.
- **Blocker** — BLK-003
- **Next action** — Extend the review graph with typed course windows and recurrence, deterministic exercises and a staff comparison workflow. Keep unsupported lines outside the single-line Android signer.
- **Last updated** — 2026-12-15T07:28:15+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/transitions.py, server/test_transitions.py, contracts/transition-v2.schema.json
- **Required test** — AT-LIM-047
- **Acceptance** — Check identity, changed fields, stale pack mapping, invalid amounts, duplicate ingredients, subject and revision continuity. No v2 issuance.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': ['T3-PRODUCT-1', 'V4-PACK-INTEGRITY'], 'end_to_end': ['V4-EDGE-PACK'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-048 · Virtual-versus-physical comprehension

- **Category** — Medication identification
- **Original limitation** — Virtual-versus-physical comprehension
- **Proposed solution** — Introduce supervised physical-pack rehearsal and record whether the exercise used real verified packaging or simulated images.
- **Priority** — P1
- **Dependencies** — LIM-047
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Browser simulation only.
- **Modified files** — apps/workstation/src/Practice.tsx
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx
- **Residual risk** — Full acceptance outstanding for virtual-versus-physical comprehension
- **Blocker** — —
- **Next action** — Introduce supervised physical-pack rehearsal and record whether the exercise used real verified packaging or simulated images.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx
- **Required test** — AT-LIM-048
- **Acceptance** — Introduce supervised physical-pack rehearsal and record whether the exercise used real verified packaging or simulated images.
- **Human approval** — Dispensing pharmacist
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-049 · Tamil-only limitation

- **Category** — Accessibility
- **Original limitation** — Tamil-only limitation
- **Proposed solution** — Build an extensible internationalization architecture, beginning with Tamil and English and allowing additional professionally reviewed Indian languages.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Tamil playback and English staff interface only.
- **Modified files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Residual risk** — Full acceptance outstanding for tamil-only limitation
- **Blocker** — —
- **Next action** — Build an extensible internationalization architecture, beginning with Tamil and English and allowing additional professionally reviewed Indian languages.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-049
- **Acceptance** — Build an extensible internationalization architecture, beginning with Tamil and English and allowing additional professionally reviewed Indian languages.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-050 · Unverified pronunciation

- **Category** — Accessibility
- **Original limitation** — Unverified pronunciation
- **Proposed solution** — Create a regional-language review workflow covering pronunciation, dialect, meaning and numerical accuracy.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Fluency and listening checkboxes, no independent credential.
- **Modified files** — server/app.py
- **Tests** — —
- **Evidence** — server/app.py
- **Residual risk** — Full acceptance outstanding for unverified pronunciation
- **Blocker** — BLK-002
- **Next action** — Create a regional-language review workflow covering pronunciation, dialect, meaning and numerical accuracy.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/app.py
- **Required test** — AT-LIM-050
- **Acceptance** — Create a regional-language review workflow covering pronunciation, dialect, meaning and numerical accuracy.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-051 · Unfamiliar symbols

- **Category** — Accessibility
- **Original limitation** — Unfamiliar symbols
- **Proposed solution** — Provide icon onboarding, spoken explanations and comprehension testing.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Spoken prompts and pictorial choices.
- **Modified files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Residual risk** — Full acceptance outstanding for unfamiliar symbols
- **Blocker** — —
- **Next action** — Provide icon onboarding, spoken explanations and comprehension testing.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-051
- **Acceptance** — Provide icon onboarding, spoken explanations and comprehension testing.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-052 · Limited digital literacy

- **Category** — Accessibility
- **Original limitation** — Limited digital literacy
- **Proposed solution** — Implement guided one-action-at-a-time navigation, predictable controls and recovery from accidental selections.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Single-step pack, amount, time, back and skip.
- **Modified files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Residual risk** — Full acceptance outstanding for limited digital literacy
- **Blocker** — —
- **Next action** — Implement guided one-action-at-a-time navigation, predictable controls and recovery from accidental selections.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-052
- **Acceptance** — Implement guided one-action-at-a-time navigation, predictable controls and recovery from accidental selections.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-053 · Visual impairment

- **Category** — Accessibility
- **Original limitation** — Visual impairment
- **Proposed solution** — Support screen readers, spoken navigation, accessible control names and alternative nonvisual workflows.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Tamil accessible names and spoken prompts.
- **Modified files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Residual risk** — Full acceptance outstanding for visual impairment
- **Blocker** — —
- **Next action** — Support screen readers, spoken navigation, accessible control names and alternative nonvisual workflows.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-053
- **Acceptance** — Support screen readers, spoken navigation, accessible control names and alternative nonvisual workflows.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-054 · Hearing impairment

- **Category** — Accessibility
- **Original limitation** — Hearing impairment
- **Proposed solution** — Provide optional visual sequences, vibration cues and appropriate alternative communication support.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Visual rehearsal and silent help.
- **Modified files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Residual risk** — Full acceptance outstanding for hearing impairment
- **Blocker** — —
- **Next action** — Provide optional visual sequences, vibration cues and appropriate alternative communication support.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-054
- **Acceptance** — Provide optional visual sequences, vibration cues and appropriate alternative communication support.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-055 · Cognitive impairment

- **Category** — Accessibility
- **Original limitation** — Cognitive impairment
- **Proposed solution** — Support supervised modes, repetition and appropriately consented caregiver participation. Do not claim unsupervised suitability without validation.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Repeat, skip and caregiver consent.
- **Modified files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Residual risk** — Full acceptance outstanding for cognitive impairment
- **Blocker** — —
- **Next action** — Support supervised modes, repetition and appropriately consented caregiver participation. Do not claim unsupervised suitability without validation.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-055
- **Acceptance** — Support supervised modes, repetition and appropriately consented caregiver participation. Do not claim unsupervised suitability without validation.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-056 · Motor limitations

- **Category** — Accessibility
- **Original limitation** — Motor limitations
- **Proposed solution** — Provide large touch targets, configurable interaction sensitivity and accessible input alternatives.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Large pictorial choices and keyboard controls.
- **Modified files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Residual risk** — Full acceptance outstanding for motor limitations
- **Blocker** — —
- **Next action** — Provide large touch targets, configurable interaction sensitivity and accessible input alternatives.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-056
- **Acceptance** — Provide large touch targets, configurable interaction sensitivity and accessible input alternatives.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-057 · Assistive-technology verification

- **Category** — Accessibility
- **Original limitation** — Assistive-technology verification
- **Proposed solution** — Test TalkBack, keyboard navigation, switch access, font scaling and accessibility services.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Browser keyboard coverage, hardware services pending.
- **Modified files** — apps/workstation/active-test.mjs
- **Tests** — —
- **Evidence** — apps/workstation/active-test.mjs
- **Residual risk** — Full acceptance outstanding for assistive-technology verification
- **Blocker** — BLK-001
- **Next action** — Test TalkBack, keyboard navigation, switch access, font scaling and accessibility services.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/active-test.mjs
- **Required test** — AT-LIM-057
- **Acceptance** — Test TalkBack, keyboard navigation, switch access, font scaling and accessibility services.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-058 · Icon-comprehension research

- **Category** — Accessibility
- **Original limitation** — Icon-comprehension research
- **Proposed solution** — Implement an independently testable icon-understanding study framework.
- **Priority** — P2
- **Dependencies** — LIM-051
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for icon-comprehension research
- **Blocker** — —
- **Next action** — Implement an independently testable icon-understanding study framework.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-058
- **Acceptance** — Implement an independently testable icon-understanding study framework.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-059 · Accessibility compliance

- **Category** — Accessibility
- **Original limitation** — Accessibility compliance
- **Proposed solution** — Audit relevant WCAG 2.2 AA criteria and native Android accessibility requirements. Report actual passing and failing checks.
- **Priority** — P2
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for accessibility compliance
- **Blocker** — —
- **Next action** — Audit relevant WCAG 2.2 AA criteria and native Android accessibility requirements. Report actual passing and failing checks.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-059
- **Acceptance** — Audit relevant WCAG 2.2 AA criteria and native Android accessibility requirements. Report actual passing and failing checks.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-060 · Smartphone exclusion

- **Category** — Accessibility
- **Original limitation** — Smartphone exclusion
- **Proposed solution** — Build printable, professionally approved pictorial medication cards and assisted pharmacy workflows for patients without compatible phones.
- **Priority** — P1
- **Dependencies** — LIM-047
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Staff-assisted practice, no printable guide.
- **Modified files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Residual risk** — Full acceptance outstanding for smartphone exclusion
- **Blocker** — —
- **Next action** — Build printable, professionally approved pictorial medication cards and assisted pharmacy workflows for patients without compatible phones.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt
- **Required test** — AT-LIM-060
- **Acceptance** — Build printable, professionally approved pictorial medication cards and assisted pharmacy workflows for patients without compatible phones.
- **Human approval** — Accessibility panel
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-061 · Guessing

- **Category** — Patient comprehension
- **Original limitation** — Guessing
- **Proposed solution** — Use varied questions and independently structured verification tasks to reduce reliance on chance.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Rehearsal retries after correction.
- **Modified files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, server/operations.py
- **Residual risk** — Full acceptance outstanding for guessing
- **Blocker** — —
- **Next action** — Use varied questions and independently structured verification tasks to reduce reliance on chance.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-061
- **Acceptance** — Use varied questions and independently structured verification tasks to reduce reliance on chance.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-062 · Position memorization

- **Category** — Patient comprehension
- **Original limitation** — Position memorization
- **Proposed solution** — Randomize presentation order and distinguish visual recognition from position memorization.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Swapped order on second attempt only.
- **Modified files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, server/operations.py
- **Residual risk** — Full acceptance outstanding for position memorization
- **Blocker** — —
- **Next action** — Randomize presentation order and distinguish visual recognition from position memorization.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-062
- **Acceptance** — Randomize presentation order and distinguish visual recognition from position memorization.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-063 · Missing food comprehension

- **Category** — Patient comprehension
- **Original limitation** — Missing food comprehension
- **Proposed solution** — Include approved before-food or after-food instructions in rehearsal when relevant.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Food is in the guide but never scored.
- **Modified files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, server/operations.py
- **Residual risk** — Full acceptance outstanding for missing food comprehension
- **Blocker** — —
- **Next action** — Include approved before-food or after-food instructions in rehearsal when relevant.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-063
- **Acceptance** — Include approved before-food or after-food instructions in rehearsal when relevant.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-064 · Missing duration comprehension

- **Category** — Patient comprehension
- **Original limitation** — Missing duration comprehension
- **Proposed solution** — Test applicable start dates, end dates and treatment duration through validated accessible representations.
- **Priority** — P1
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for missing duration comprehension
- **Blocker** — —
- **Next action** — Test applicable start dates, end dates and treatment duration through validated accessible representations.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-064
- **Acceptance** — Test applicable start dates, end dates and treatment duration through validated accessible representations.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-065 · Missing strength comprehension

- **Category** — Patient comprehension
- **Original limitation** — Missing strength comprehension
- **Proposed solution** — Introduce professionally verified package-strength discrimination exercises.
- **Priority** — P1
- **Dependencies** — LIM-042
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for missing strength comprehension
- **Blocker** — —
- **Next action** — Introduce professionally verified package-strength discrimination exercises.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-065
- **Acceptance** — Introduce professionally verified package-strength discrimination exercises.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-066 · Comprehension versus adherence

- **Category** — Patient comprehension
- **Original limitation** — Comprehension versus adherence
- **Proposed solution** — Maintain separate data models and metrics for comprehension, self-reported adherence and clinically verified outcomes.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Separate rehearsal sessions, no consumption or clinical outcomes model.
- **Modified files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, server/operations.py
- **Residual risk** — Full acceptance outstanding for comprehension versus adherence
- **Blocker** — —
- **Next action** — Maintain separate data models and metrics for comprehension, self-reported adherence and clinically verified outcomes.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-066
- **Acceptance** — Maintain separate data models and metrics for comprehension, self-reported adherence and clinically verified outcomes.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-067 · Knowledge decay

- **Category** — Patient comprehension
- **Original limitation** — Knowledge decay
- **Proposed solution** — Support optional, appropriately scheduled follow-up practice.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Reopen and repeat available manually.
- **Modified files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, server/operations.py
- **Residual risk** — Full acceptance outstanding for knowledge decay
- **Blocker** — —
- **Next action** — Support optional, appropriately scheduled follow-up practice.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-067
- **Acceptance** — Support optional, appropriately scheduled follow-up practice.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-068 · Missing 24-hour human retention study

- **Category** — Patient comprehension
- **Original limitation** — Missing 24-hour human retention study
- **Proposed solution** — Implement follow-up data collection and an approved study protocol. Do not invent participant data.
- **Priority** — P2
- **Dependencies** — LIM-094
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Self-reported delayed reopening, no participants.
- **Modified files** — README.md, server/operations.py
- **Tests** — —
- **Evidence** — README.md, server/operations.py
- **Residual risk** — Full acceptance outstanding for missing 24-hour human retention study
- **Blocker** — BLK-002
- **Next action** — Implement follow-up data collection and an approved study protocol. Do not invent participant data.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — README.md, server/operations.py
- **Required test** — AT-LIM-068
- **Acceptance** — Implement follow-up data collection and an approved study protocol. Do not invent participant data.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-069 · Missing clinical effectiveness evidence

- **Category** — Patient comprehension
- **Original limitation** — Missing clinical effectiveness evidence
- **Proposed solution** — Create an evaluation framework for medication-error reduction and related clinical outcomes under appropriate independent oversight.
- **Priority** — P3
- **Dependencies** — LIM-114
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for missing clinical effectiveness evidence
- **Blocker** — BLK-002
- **Next action** — Create an evaluation framework for medication-error reduction and related clinical outcomes under appropriate independent oversight.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-069
- **Acceptance** — Create an evaluation framework for medication-error reduction and related clinical outcomes under appropriate independent oversight.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-070 · Assistance-related bias

- **Category** — Patient comprehension
- **Original limitation** — Assistance-related bias
- **Proposed solution** — Record patient, caregiver and staff assistance separately, including the stage at which assistance occurred.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Caregiver role and help codes, no stage attribution.
- **Modified files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Tests** — —
- **Evidence** — apps/workstation/src/Practice.tsx, server/operations.py
- **Residual risk** — Full acceptance outstanding for assistance-related bias
- **Blocker** — —
- **Next action** — Record patient, caregiver and staff assistance separately, including the stage at which assistance occurred.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Practice.tsx, server/operations.py
- **Required test** — AT-LIM-070
- **Acceptance** — Record patient, caregiver and staff assistance separately, including the stage at which assistance occurred.
- **Human approval** — Study lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-071 · Physical-device testing

- **Category** — Offline and mobile
- **Original limitation** — Physical-device testing
- **Proposed solution** — Create a physical Android device acceptance-test protocol and record genuine results only when devices are available.
- **Priority** — P1
- **Dependencies** — —
- **Status** — AWAITING_PHYSICAL_DEVICE_TEST
- **Implementation** — Emulator scripts and a pending hardware list.
- **Modified files** — docs/verification.md
- **Tests** — —
- **Evidence** — docs/verification.md
- **Residual risk** — Full acceptance outstanding for physical-device testing
- **Blocker** — BLK-001
- **Next action** — Create a physical Android device acceptance-test protocol and record genuine results only when devices are available.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — docs/verification.md
- **Required test** — AT-LIM-071
- **Acceptance** — Create a physical Android device acceptance-test protocol and record genuine results only when devices are available.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-072 · Muted emulator audio

- **Category** — Offline and mobile
- **Original limitation** — Muted emulator audio
- **Proposed solution** — Verify actual speaker, headphone and supported accessibility audio behavior on physical devices.
- **Priority** — P1
- **Dependencies** — —
- **Status** — AWAITING_PHYSICAL_DEVICE_TEST
- **Implementation** — Only muted emulator playback previously exercised.
- **Modified files** — docs/verification.md
- **Tests** — —
- **Evidence** — docs/verification.md
- **Residual risk** — Full acceptance outstanding for muted emulator audio
- **Blocker** — BLK-001
- **Next action** — Verify actual speaker, headphone and supported accessibility audio behavior on physical devices.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — docs/verification.md
- **Required test** — AT-LIM-072
- **Acceptance** — Verify actual speaker, headphone and supported accessibility audio behavior on physical devices.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-073 · Android-only availability

- **Category** — Offline and mobile
- **Original limitation** — Android-only availability
- **Proposed solution** — Introduce a modular patient-client architecture that permits future iOS and accessible web clients. Preserve native Android offline capability.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Native Room client and browser preview use shared scoring examples.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Tests** — —
- **Evidence** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Residual risk** — Full acceptance outstanding for android-only availability
- **Blocker** — —
- **Next action** — Introduce a modular patient-client architecture that permits future iOS and accessible web clients. Preserve native Android offline capability.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-LIM-073
- **Acceptance** — Introduce a modular patient-client architecture that permits future iOS and accessible web clients. Preserve native Android offline capability.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-074 · Older Android compatibility

- **Category** — Offline and mobile
- **Original limitation** — Older Android compatibility
- **Proposed solution** — Assess the supported device matrix and offer a safe alternative for unsupported devices. Do not weaken security merely to support obsolete operating systems.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — API 28 minimum. Unsupported handoff not formalized.
- **Modified files** — apps/android/app/build.gradle.kts
- **Tests** — —
- **Evidence** — apps/android/app/build.gradle.kts
- **Residual risk** — Full acceptance outstanding for older android compatibility
- **Blocker** — —
- **Next action** — Assess the supported device matrix and offer a safe alternative for unsupported devices. Do not weaken security merely to support obsolete operating systems.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/android/app/build.gradle.kts
- **Required test** — AT-LIM-074
- **Acceptance** — Assess the supported device matrix and offer a safe alternative for unsupported devices. Do not weaken security merely to support obsolete operating systems.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-075 · Inexact alarms

- **Category** — Offline and mobile
- **Original limitation** — Inexact alarms
- **Proposed solution** — Implement transparent reminder capability checks, delivery-status reporting and tested scheduling behavior within platform restrictions.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Notification checks, inexact alarm and due window.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Tests** — —
- **Evidence** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Residual risk** — Full acceptance outstanding for inexact alarms
- **Blocker** — —
- **Next action** — Implement transparent reminder capability checks, delivery-status reporting and tested scheduling behavior within platform restrictions.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-LIM-075
- **Acceptance** — Implement transparent reminder capability checks, delivery-status reporting and tested scheduling behavior within platform restrictions.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-076 · Manufacturer battery restrictions

- **Category** — Offline and mobile
- **Original limitation** — Manufacturer battery restrictions
- **Proposed solution** — Test and document relevant background-processing limitations across representative Android devices.
- **Priority** — P2
- **Dependencies** — —
- **Status** — AWAITING_PHYSICAL_DEVICE_TEST
- **Implementation** — Platform caveats documented, no OEM measurements.
- **Modified files** — README.md
- **Tests** — —
- **Evidence** — README.md
- **Residual risk** — Full acceptance outstanding for manufacturer battery restrictions
- **Blocker** — BLK-001
- **Next action** — Test and document relevant background-processing limitations across representative Android devices.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — README.md
- **Required test** — AT-LIM-076
- **Acceptance** — Test and document relevant background-processing limitations across representative Android devices.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-077 · Force-stop recovery

- **Category** — Offline and mobile
- **Original limitation** — Force-stop recovery
- **Proposed solution** — Detect scheduling state on reopening and safely reconcile notifications without duplicates.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Launch reconciliation, limited emulator coverage.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Tests** — —
- **Evidence** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Residual risk** — Full acceptance outstanding for force-stop recovery
- **Blocker** — —
- **Next action** — Detect scheduling state on reopening and safely reconcile notifications without duplicates.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-LIM-077
- **Acceptance** — Detect scheduling state on reopening and safely reconcile notifications without duplicates.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-078 · Fixed timezone

- **Category** — Offline and mobile
- **Original limitation** — Fixed timezone
- **Proposed solution** — Support professionally confirmed schedule policies for timezone changes. Never silently reinterpret clinical timing.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Suspends for unsupported time zone rules.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Tests** — —
- **Evidence** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Residual risk** — Full acceptance outstanding for fixed timezone
- **Blocker** — —
- **Next action** — Support professionally confirmed schedule policies for timezone changes. Never silently reinterpret clinical timing.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-LIM-078
- **Acceptance** — Support professionally confirmed schedule policies for timezone changes. Never silently reinterpret clinical timing.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-079 · Reboot reliability

- **Category** — Offline and mobile
- **Original limitation** — Reboot reliability
- **Proposed solution** — Implement automated reboot-recovery tests and physical-device verification requirements.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Boot receiver exists without physical proof. Made staff confirmation mandatory after clock jumps, checked clock reliability again at alarm delivery, guarded invalid dates and disabled notification channels. Consolidated guarded DoseV3 journeys with allowlisted preferences and restoration checks. Added the V4 scope and readiness renderer.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt, scripts/tracking.py, scripts/release_scope.py, scripts/clock_journey.py, scripts/clock_restart.py, apps/android/app/src/test/java/org/techphantoms/dose/ClockTest.kt
- **Tests** — —
- **Evidence** — apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Separate clock and timezone runs. No physical-device, vendor power-management or delivery guarantee. The clock is device-relative, not independently trusted.
- **Blocker** — BLK-001
- **Next action** — Verify exact typed model evidence and synthetic document ingestion through a disposable clinic and Edge. Keep hosted evaluation disabled.
- **Last updated** — 2026-12-15T07:21:55+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-LIM-079
- **Acceptance** — Implement automated reboot-recovery tests and physical-device verification requirements.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': ['V4-CLOCK-DEVICE'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-080 · Manual file transfer

- **Category** — Offline and mobile
- **Original limitation** — Manual file transfer
- **Proposed solution** — Introduce authenticated QR-assisted pairing and secure transfer options, while preserving manual signed-file import as a fallback. A QR code must not expose sensitive health information directly.
- **Priority** — P1
- **Dependencies** — LIM-083
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Signed file transfer only.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Tests** — —
- **Evidence** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Residual risk** — Full acceptance outstanding for manual file transfer
- **Blocker** — —
- **Next action** — Introduce authenticated QR-assisted pairing and secure transfer options, while preserving manual signed-file import as a fallback. A QR code must not expose sensitive health information directly.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-LIM-080
- **Acceptance** — Introduce authenticated QR-assisted pairing and secure transfer options, while preserving manual signed-file import as a fallback. A QR code must not expose sensitive health information directly.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-081 · Disconnected prescription withdrawal

- **Category** — Offline and mobile
- **Original limitation** — Disconnected prescription withdrawal
- **Proposed solution** — Develop a safe revision-delivery and acknowledgment protocol, including human follow-up for unreachable patients.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Withdrawal receipts bind to the latest signed revision. The workstation shows acknowledgement, rejects stale receipts, marks a missing withdrawal receipt as urgent and the phone binds to the patient. Automated tests pass. Signed manual transfer is still the only channel: the workstation cannot withdraw guidance from an unreachable phone, so the earlier guide stays visible until staff reach the patient in person.
- **Modified files** — server/returns.py, server/app.py, apps/android/app/src/main/java/org/techphantoms/dose/DeviceProof.kt, apps/workstation/src/DeviceReturns.tsx
- **Tests** — T-RETURNS
- **Evidence** — server/test_returns.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — No remote channel exists. An unreachable phone keeps showing the earlier guide until staff reach the patient in person. This is a partial mitigation, not full resolution of disconnected withdrawal.
- **Blocker** — —
- **Next action** — Plan a patient-contact escalation route for unreachable devices.
- **Last updated** — 2026-12-14T22:58:15+05:30
- **Responsible agent** — Buffy
- **Commit** — ba6d073
- **Expected files** — server/returns.py, server/002.sql, server/app.py, apps/android/app/src/main/java/org/techphantoms/dose/DeviceProof.kt, apps/workstation/src/Counter.tsx
- **Required test** — AT-LIM-081
- **Acceptance** — Verify signature, active case, trusted key, replay, wrong clinic, revocation, migration and failed-login limits with synthetic credentials.
- **Human approval** — Clinical lead and device QA
- **Verification** — {'automated': ['T-RETURNS'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-082 · Device replacement and recovery

- **Category** — Offline and mobile
- **Original limitation** — Device replacement and recovery
- **Proposed solution** — Support authenticated device replacement, authorized re-provisioning, revision restoration and revocation of lost-device access.
- **Priority** — P2
- **Dependencies** — LIM-080
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for device replacement and recovery
- **Blocker** — —
- **Next action** — Support authenticated device replacement, authorized re-provisioning, revision restoration and revocation of lost-device access.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt, apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-LIM-082
- **Acceptance** — Support authenticated device replacement, authorized re-provisioning, revision restoration and revocation of lost-device access.
- **Human approval** — Device QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-083 · Unsigned patient-session results

- **Category** — Security and privacy
- **Original limitation** — Unsigned patient-session results
- **Proposed solution** — Implement device-authenticated and cryptographically signed result submissions.
- **Priority** — P0
- **Dependencies** — —
- **Status** — IN_PROGRESS
- **Implementation** — Staff routes verify an ECDSA P-256 envelope from the enrolled phone against the latest signed revision, its manifest hash, status and case. Replay, conflicting payloads, unenrolled or revoked keys, unsigned promotion and cross-clinic access are rejected. SQLite v3 migration leaves existing rows unchanged.
- **Modified files** — server/returns.py, server/002.sql, server/app.py, server/conftest.py, server/test_returns.py, server/store.py, server/operations.py, apps/android/app/src/main/java/org/techphantoms/dose/DeviceProof.kt, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt, apps/workstation/src/DeviceReturns.tsx, apps/workstation/src/Counter.tsx
- **Tests** — T-RETURNS
- **Evidence** — server/test_returns.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Independent cryptographic and security review outstanding. Signed files still move by hand, and revocation only blocks future imports on this workstation.
- **Blocker** — —
- **Next action** — Obtain independent review of the return envelope and the SQLite v3 migration.
- **Last updated** — 2026-12-14T23:27:46+05:30
- **Responsible agent** — Buffy
- **Commit** — ba6d073
- **Expected files** — server/returns.py, server/002.sql, server/app.py, apps/android/app/src/main/java/org/techphantoms/dose/DeviceProof.kt, apps/workstation/src/Counter.tsx
- **Required test** — AT-LIM-083
- **Acceptance** — Verify signature, active case, trusted key, replay, wrong clinic, revocation, migration and failed-login limits with synthetic credentials.
- **Human approval** — Security owner
- **Verification** — {'automated': ['T-RETURNS'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-084 · Unencrypted export confidentiality

- **Category** — Security and privacy
- **Original limitation** — Unencrypted export confidentiality
- **Proposed solution** — Add recipient-bound authenticated encryption for sensitive exported packages where appropriate.
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for unencrypted export confidentiality
- **Blocker** — —
- **Next action** — Add recipient-bound authenticated encryption for sensitive exported packages where appropriate.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py, server/store.py
- **Required test** — AT-LIM-084
- **Acceptance** — Add recipient-bound authenticated encryption for sensitive exported packages where appropriate.
- **Human approval** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-085 · Demo PIN

- **Category** — Security and privacy
- **Original limitation** — Demo PIN
- **Proposed solution** — Replace the shared or static demo authentication mechanism with secure device authentication, role-based authorization and rate limiting.
- **Priority** — P0
- **Dependencies** — —
- **Status** — IN_PROGRESS
- **Implementation** — Each phone sets its own staff PIN at first handoff and stores only a salted PBKDF2-HMAC-SHA256 hash with 120000 rounds. Five failures lock input for 30 seconds. The compiled PIN digest and its provisioning step were removed. Workstation login is throttled and validation errors are redacted. Login throttling and redaction are also covered by T-RETURNS in server/test_returns.py.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/DevicePin.kt, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt, apps/android/app/src/test/java/org/techphantoms/dose/PinTest.kt, scripts/provision.py, scripts/emulator_journey.py, scripts/device_check.py, scripts/return_check.py, scripts/sarah_device.py, server/app.py
- **Tests** — T-PIN
- **Evidence** — apps/android/app/src/test/java/org/techphantoms/dose/PinTest.kt, server/test_returns.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — The PIN identifies a phone, not a person. Shared staff use and PIN recovery still need per-staff credentials and managed provisioning. Independent security review outstanding.
- **Blocker** — —
- **Next action** — Replace the per-phone PIN with per-staff credentials under LIM-086 and LIM-113.
- **Last updated** — 2026-12-14T23:27:46+05:30
- **Responsible agent** — Buffy
- **Commit** — ba6d073
- **Expected files** — server/returns.py, server/002.sql, server/app.py, apps/android/app/src/main/java/org/techphantoms/dose/DeviceProof.kt, apps/workstation/src/Counter.tsx
- **Required test** — AT-LIM-085
- **Acceptance** — Verify signature, active case, trusted key, replay, wrong clinic, revocation, migration and failed-login limits with synthetic credentials.
- **Human approval** — Security owner
- **Verification** — {'automated': ['T-PIN'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-086 · Signing-key lifecycle

- **Category** — Security and privacy
- **Original limitation** — Signing-key lifecycle
- **Proposed solution** — Implement protected key generation, storage, rotation, revocation and auditable trust management.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Encrypted PKCS#8 wrapping, public binding and legacy archive signature verification. Missing key stops setup.
- **Modified files** — server/store.py, server/issuer.py, scripts/backup.py, server/test_identity.py
- **Tests** — T3-V7-1
- **Evidence** — server/store.py, server/issuer.py, scripts/backup.py, server/test_identity.py
- **Residual risk** — Managed issuance, approved rotation and revocation distribution still required.
- **Blocker** — —
- **Next action** — Managed issuance, approved rotation and revocation distribution still required.
- **Last updated** — 2026-12-15T00:02:54+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/store.py, scripts/backup.py, server/test_identity.py
- **Required test** — AT-LIM-086
- **Acceptance** — Refuse missing or swapped issuer and preserve public identity across backup and restore. Retain explicit rotation as an external gate.
- **Human approval** — Security owner
- **Verification** — {'automated': ['T3-V7-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-087 · Issuer-specific APK rebuild

- **Category** — Security and privacy
- **Original limitation** — Issuer-specific APK rebuild
- **Proposed solution** — Replace hardcoded issuer provisioning with authenticated, configurable trust provisioning.
- **Priority** — P0
- **Dependencies** — LIM-086
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Build-time public key provisioning.
- **Modified files** — scripts/provision.py
- **Tests** — —
- **Evidence** — scripts/provision.py
- **Residual risk** — Full acceptance outstanding for issuer-specific apk rebuild
- **Blocker** — —
- **Next action** — Replace hardcoded issuer provisioning with authenticated, configurable trust provisioning.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — scripts/provision.py
- **Required test** — AT-LIM-087
- **Acceptance** — Replace hardcoded issuer provisioning with authenticated, configurable trust provisioning.
- **Human approval** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-088 · Fixed patient identifier

- **Category** — Security and privacy
- **Original limitation** — Fixed patient identifier
- **Proposed solution** — Remove hardcoded fictional case UUID dependencies from production workflows.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Case checked at import, hardcoded demo identity.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt
- **Tests** — —
- **Evidence** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt
- **Residual risk** — Full acceptance outstanding for fixed patient identifier
- **Blocker** — —
- **Next action** — Remove hardcoded fictional case UUID dependencies from production workflows.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Vault.kt
- **Required test** — AT-LIM-088
- **Acceptance** — Remove hardcoded fictional case UUID dependencies from production workflows.
- **Human approval** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-089 · Single-case architecture

- **Category** — Security and privacy
- **Original limitation** — Single-case architecture
- **Proposed solution** — Implement properly isolated multiple patient profiles and secure shared-device workflows.
- **Priority** — P0
- **Dependencies** — LIM-088
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Two clinic fixtures and case filters, one device slot.
- **Modified files** — server/app.py, server/store.py
- **Tests** — —
- **Evidence** — server/app.py, server/store.py
- **Residual risk** — Full acceptance outstanding for single-case architecture
- **Blocker** — —
- **Next action** — Implement properly isolated multiple patient profiles and secure shared-device workflows.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/app.py, server/store.py
- **Required test** — AT-LIM-089
- **Acceptance** — Implement properly isolated multiple patient profiles and secure shared-device workflows.
- **Human approval** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-090 · Debug application distribution

- **Category** — Security and privacy
- **Original limitation** — Debug application distribution
- **Proposed solution** — Create release-build configurations and controlled signing processes. Keep development and production identities separate.
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for debug application distribution
- **Blocker** — —
- **Next action** — Create release-build configurations and controlled signing processes. Keep development and production identities separate.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/android/app/build.gradle.kts
- **Required test** — AT-LIM-090
- **Acceptance** — Create release-build configurations and controlled signing processes. Keep development and production identities separate.
- **Human approval** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-091 · Missing penetration test

- **Category** — Security and privacy
- **Original limitation** — Missing penetration test
- **Proposed solution** — Implement automated security testing and document the requirement for independent penetration testing.
- **Priority** — P0
- **Dependencies** — —
- **Status** — AWAITING_SECURITY_REVIEW
- **Implementation** — server/test_security.py runs adversarial HTTP checks: the local action header and same-origin rule, host allow-list, forged and expired sessions, role split, cookie flags, the 9 MB body limit, path and injection probes, non-echoing validation errors and closed schema and documentation routes. The openapi route was found public and is now disabled. Automated tests do not replace an independent penetration test.
- **Modified files** — server/app.py, server/test_security.py
- **Tests** — T-SECURITY
- **Evidence** — server/test_security.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — These are self-authored checks. No external penetration test, dependency audit or hostile review has been done, so the security risk is not resolved.
- **Blocker** — BLK-005
- **Next action** — Commission an independent penetration test before any shared server.
- **Last updated** — 2026-12-14T22:58:15+05:30
- **Responsible agent** — Buffy
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/test_acceptance.py
- **Required test** — AT-LIM-091
- **Acceptance** — Implement automated security testing and document the requirement for independent penetration testing.
- **Human approval** — Independent security reviewer
- **Verification** — {'automated': ['T-SECURITY'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-092 · Encryption at rest

- **Category** — Security and privacy
- **Original limitation** — Encryption at rest
- **Proposed solution** — Protect sensitive workstation and mobile data using appropriate operating-system-backed storage and cryptographic controls.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Encrypted manual backup only.
- **Modified files** — scripts/backup.py
- **Tests** — —
- **Evidence** — scripts/backup.py
- **Residual risk** — Full acceptance outstanding for encryption at rest
- **Blocker** — —
- **Next action** — Protect sensitive workstation and mobile data using appropriate operating-system-backed storage and cryptographic controls.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — scripts/backup.py
- **Required test** — AT-LIM-092
- **Acceptance** — Protect sensitive workstation and mobile data using appropriate operating-system-backed storage and cryptographic controls.
- **Human approval** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-093 · Audit-log integrity

- **Category** — Security and privacy
- **Original limitation** — Audit-log integrity
- **Proposed solution** — Implement tamper-evident audit records, access controls and secure retention.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Audit rows and immutable revision update trigger.
- **Modified files** — server/001.sql
- **Tests** — —
- **Evidence** — server/001.sql
- **Residual risk** — Full acceptance outstanding for audit-log integrity
- **Blocker** — —
- **Next action** — Implement tamper-evident audit records, access controls and secure retention.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/001.sql
- **Required test** — AT-LIM-093
- **Acceptance** — Implement tamper-evident audit records, access controls and secure retention.
- **Human approval** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-094 · Consent and data governance

- **Category** — Security and privacy
- **Original limitation** — Consent and data governance
- **Proposed solution** — Support informed consent, caregiver authorization, data minimization, retention policies, permitted deletion requests and legally required record preservation.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Consent flags for recording and caregiver mode.
- **Modified files** — server/app.py, server/store.py
- **Tests** — —
- **Evidence** — server/app.py, server/store.py
- **Residual risk** — Full acceptance outstanding for consent and data governance
- **Blocker** — —
- **Next action** — Support informed consent, caregiver authorization, data minimization, retention policies, permitted deletion requests and legally required record preservation.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/app.py, server/store.py
- **Required test** — AT-LIM-094
- **Acceptance** — Support informed consent, caregiver authorization, data minimization, retention policies, permitted deletion requests and legally required record preservation.
- **Human approval** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-095 · Local workstation restriction

- **Category** — Backend and scalability
- **Original limitation** — Local workstation restriction
- **Proposed solution** — Support modular local-first and optional authorized network deployments.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Loopback deployment.
- **Modified files** — scripts/serve.py
- **Tests** — —
- **Evidence** — scripts/serve.py
- **Residual risk** — Full acceptance outstanding for local workstation restriction
- **Blocker** — —
- **Next action** — Support modular local-first and optional authorized network deployments.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — scripts/serve.py
- **Required test** — AT-LIM-095
- **Acceptance** — Support modular local-first and optional authorized network deployments.
- **Human approval** — Operations owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-096 · SQLite scaling concerns

- **Category** — Backend and scalability
- **Original limitation** — SQLite scaling concerns
- **Proposed solution** — Retain SQLite for suitable offline deployments and introduce a migration path to PostgreSQL for larger multi-user environments.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — SQLite WAL and local transaction guards.
- **Modified files** — server/001.sql, server/store.py
- **Tests** — —
- **Evidence** — server/001.sql, server/store.py
- **Residual risk** — Full acceptance outstanding for sqlite scaling concerns
- **Blocker** — —
- **Next action** — Retain SQLite for suitable offline deployments and introduce a migration path to PostgreSQL for larger multi-user environments.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/001.sql, server/store.py
- **Required test** — AT-LIM-096
- **Acceptance** — Retain SQLite for suitable offline deployments and introduce a migration path to PostgreSQL for larger multi-user environments.
- **Human approval** — Operations owner
- **Verification** — {'automated': ['T3-BENCH-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-097 · Single provider worker

- **Category** — Backend and scalability
- **Original limitation** — Single provider worker
- **Proposed solution** — Develop isolated background job processing with bounded concurrency and safe cancellation.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — One queued worker with cancellation.
- **Modified files** — server/operations.py
- **Tests** — —
- **Evidence** — server/operations.py
- **Residual risk** — Full acceptance outstanding for single provider worker
- **Blocker** — —
- **Next action** — Develop isolated background job processing with bounded concurrency and safe cancellation.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/operations.py
- **Required test** — AT-LIM-097
- **Acceptance** — Develop isolated background job processing with bounded concurrency and safe cancellation.
- **Human approval** — Operations owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-098 · Provider blocking

- **Category** — Backend and scalability
- **Original limitation** — Provider blocking
- **Proposed solution** — Implement timeouts, bounded retries, circuit breakers and appropriate fallback behavior.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Timeouts, error redaction and local fallback.
- **Modified files** — server/providers.py
- **Tests** — —
- **Evidence** — server/providers.py
- **Residual risk** — Full acceptance outstanding for provider blocking
- **Blocker** — —
- **Next action** — Implement timeouts, bounded retries, circuit breakers and appropriate fallback behavior.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/providers.py
- **Required test** — AT-LIM-098
- **Acceptance** — Implement timeouts, bounded retries, circuit breakers and appropriate fallback behavior.
- **Human approval** — Operations owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-099 · Missing load testing

- **Category** — Backend and scalability
- **Original limitation** — Missing load testing
- **Proposed solution** — Create reproducible workload tests covering concurrent staff, imports, patient sessions and provider tasks.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Small concurrent approval test only.
- **Modified files** — server/test_acceptance.py
- **Tests** — —
- **Evidence** — server/test_acceptance.py
- **Residual risk** — Full acceptance outstanding for missing load testing
- **Blocker** — —
- **Next action** — Create reproducible workload tests covering concurrent staff, imports, patient sessions and provider tasks.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/test_acceptance.py
- **Required test** — AT-LIM-099
- **Acceptance** — Create reproducible workload tests covering concurrent staff, imports, patient sessions and provider tasks.
- **Human approval** — Operations owner
- **Verification** — {'automated': ['T3-BENCH-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-100 · Availability

- **Category** — Backend and scalability
- **Original limitation** — Availability
- **Proposed solution** — Document and implement an appropriate high-availability architecture for production environments without making unnecessary infrastructure mandatory for the local prototype.
- **Priority** — P3
- **Dependencies** — LIM-099
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for availability
- **Blocker** — —
- **Next action** — Document and implement an appropriate high-availability architecture for production environments without making unnecessary infrastructure mandatory for the local prototype.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/operations.py
- **Required test** — AT-LIM-100
- **Acceptance** — Document and implement an appropriate high-availability architecture for production environments without making unnecessary infrastructure mandatory for the local prototype.
- **Human approval** — Operations owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-101 · Missing observability

- **Category** — Backend and scalability
- **Original limitation** — Missing observability
- **Proposed solution** — Add structured logs, metrics, health checks, queue monitoring and alert thresholds.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Local job status, no operational alerts.
- **Modified files** — server/operations.py
- **Tests** — —
- **Evidence** — server/operations.py
- **Residual risk** — Full acceptance outstanding for missing observability
- **Blocker** — —
- **Next action** — Add structured logs, metrics, health checks, queue monitoring and alert thresholds.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/operations.py
- **Required test** — AT-LIM-101
- **Acceptance** — Add structured logs, metrics, health checks, queue monitoring and alert thresholds.
- **Human approval** — Operations owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-102 · Missing hospital interoperability

- **Category** — Backend and scalability
- **Original limitation** — Missing hospital interoperability
- **Proposed solution** — Build standards-aligned adapters for relevant FHIR resources, including MedicationRequest, MedicationStatement, MedicationDispense, Patient, Practitioner, Provenance, Consent and AuditEvent. Validate actual profiles and integration requirements.
- **Priority** — P2
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for missing hospital interoperability
- **Blocker** — —
- **Next action** — Build standards-aligned adapters for relevant FHIR resources, including MedicationRequest, MedicationStatement, MedicationDispense, Patient, Practitioner, Provenance, Consent and AuditEvent. Validate actual profiles and integration requirements.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/operations.py
- **Required test** — AT-LIM-102
- **Acceptance** — Build standards-aligned adapters for relevant FHIR resources, including MedicationRequest, MedicationStatement, MedicationDispense, Patient, Practitioner, Provenance, Consent and AuditEvent. Validate actual profiles and integration requirements.
- **Human approval** — Operations owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-103 · Windows-specific development

- **Category** — Backend and scalability
- **Original limitation** — Windows-specific development
- **Proposed solution** — Provide reproducible cross-platform development and deployment instructions. Use containers where appropriate, while retaining the existing Windows setup.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Locked dependencies and Windows instructions.
- **Modified files** — README.md, requirements.lock
- **Tests** — —
- **Evidence** — README.md, requirements.lock
- **Residual risk** — Full acceptance outstanding for windows-specific development
- **Blocker** — —
- **Next action** — Provide reproducible cross-platform development and deployment instructions. Use containers where appropriate, while retaining the existing Windows setup.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — README.md, requirements.lock
- **Required test** — AT-LIM-103
- **Acceptance** — Provide reproducible cross-platform development and deployment instructions. Use containers where appropriate, while retaining the existing Windows setup.
- **Human approval** — Operations owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-104 · Missing production CI/CD and disaster recovery

- **Category** — Backend and scalability
- **Original limitation** — Missing production CI/CD and disaster recovery
- **Proposed solution** — Create automated testing pipelines, release gates, migration tests, encrypted backup verification and documented recovery procedures.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Encrypted recovery script and regression tests.
- **Modified files** — scripts/backup.py
- **Tests** — —
- **Evidence** — scripts/backup.py
- **Residual risk** — Full acceptance outstanding for missing production ci/cd and disaster recovery
- **Blocker** — —
- **Next action** — Create automated testing pipelines, release gates, migration tests, encrypted backup verification and documented recovery procedures.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — scripts/backup.py
- **Required test** — AT-LIM-104
- **Acceptance** — Create automated testing pipelines, release gates, migration tests, encrypted backup verification and documented recovery procedures.
- **Human approval** — Operations owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-105 · Artificial-looking visuals

- **Category** — UI and performance
- **Original limitation** — Artificial-looking visuals
- **Proposed solution** — Replace cartoonish medical objects with photorealistic, professionally designed visual assets.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Shared textured fictional boxes in local rendered scenes.
- **Modified files** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Tests** — —
- **Evidence** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Residual risk** — Full acceptance outstanding for artificial-looking visuals
- **Blocker** — —
- **Next action** — Replace cartoonish medical objects with photorealistic, professionally designed visual assets.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Required test** — AT-LIM-105
- **Acceptance** — Replace cartoonish medical objects with photorealistic, professionally designed visual assets.
- **Human approval** — Design and QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-106 · Cinematic interface obstructing tasks

- **Category** — UI and performance
- **Original limitation** — Cinematic interface obstructing tasks
- **Proposed solution** — Separate storytelling, clinical operations and patient interfaces.
- **Priority** — P1
- **Dependencies** — —
- **Status** — IN_PROGRESS
- **Implementation** — Separate staff route, presentation and text-free practice.
- **Modified files** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Tests** — —
- **Evidence** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Residual risk** — Full acceptance outstanding for cinematic interface obstructing tasks
- **Blocker** — —
- **Next action** — Finish the seven-chapter story and verify the rehearsal and handoff without exposing private data.
- **Last updated** — 2026-12-15T00:02:54+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Story.tsx, apps/workstation/src/story.css, apps/workstation/active-test.mjs
- **Required test** — AT-LIM-106
- **Acceptance** — No judgment required to find the primary action. Keyboard, 320px and no WebGL must still work. Use measured fictional data.
- **Human approval** — Design and QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-107 · Heavy 3D rendering

- **Category** — UI and performance
- **Original limitation** — Heavy 3D rendering
- **Proposed solution** — Implement adaptive graphics quality and lightweight fallbacks.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Static WebGL fallback and reduced motion.
- **Modified files** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Tests** — —
- **Evidence** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Residual risk** — Full acceptance outstanding for heavy 3d rendering
- **Blocker** — —
- **Next action** — Implement adaptive graphics quality and lightweight fallbacks.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Required test** — AT-LIM-107
- **Acceptance** — Implement adaptive graphics quality and lightweight fallbacks.
- **Human approval** — Design and QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-108 · Large JavaScript chunks

- **Category** — UI and performance
- **Original limitation** — Large JavaScript chunks
- **Proposed solution** — Optimize code splitting, lazy loading, unused dependencies and asset delivery.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Lazy scene chunk still exceeds 500 kB raw.
- **Modified files** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Tests** — —
- **Evidence** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Residual risk** — Full acceptance outstanding for large javascript chunks
- **Blocker** — —
- **Next action** — Optimize code splitting, lazy loading, unused dependencies and asset delivery.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Required test** — AT-LIM-108
- **Acceptance** — Optimize code splitting, lazy loading, unused dependencies and asset delivery.
- **Human approval** — Design and QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-109 · Unknown battery usage

- **Category** — UI and performance
- **Original limitation** — Unknown battery usage
- **Proposed solution** — Create performance and energy-consumption measurement procedures for representative devices.
- **Priority** — P2
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for unknown battery usage
- **Blocker** — BLK-001
- **Next action** — Create performance and energy-consumption measurement procedures for representative devices.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/workstation/src/Story.tsx, apps/workstation/src/Scene.ts
- **Required test** — AT-LIM-109
- **Acceptance** — Create performance and energy-consumption measurement procedures for representative devices.
- **Human approval** — Design and QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-110 · Limited browser testing

- **Category** — UI and performance
- **Original limitation** — Limited browser testing
- **Proposed solution** — Test Chromium, Firefox, Safari-compatible environments and mobile browsers where available.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Edge with responsive viewports and fallback modes.
- **Modified files** — apps/workstation/active-test.mjs
- **Tests** — —
- **Evidence** — apps/workstation/active-test.mjs
- **Residual risk** — Full acceptance outstanding for limited browser testing
- **Blocker** — —
- **Next action** — Test Chromium, Firefox, Safari-compatible environments and mobile browsers where available.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/active-test.mjs
- **Required test** — AT-LIM-110
- **Acceptance** — Test Chromium, Firefox, Safari-compatible environments and mobile browsers where available.
- **Human approval** — Design and QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-111 · Staff unlock interaction issues

- **Category** — UI and performance
- **Original limitation** — Staff unlock interaction issues
- **Proposed solution** — Investigate and correct focus, touch handling, authentication-state transitions and double-tap defects.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Prior emulator reported an extra tap after replay.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt, docs/verification.md
- **Tests** — —
- **Evidence** — apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt, docs/verification.md
- **Residual risk** — Full acceptance outstanding for staff unlock interaction issues
- **Blocker** — —
- **Next action** — Investigate and correct focus, touch handling, authentication-state transitions and double-tap defects.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt, docs/verification.md
- **Required test** — AT-LIM-111
- **Acceptance** — Investigate and correct focus, touch handling, authentication-state transitions and double-tap defects.
- **Human approval** — Design and QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-112 · Excessive pharmacy workflow

- **Category** — UI and performance
- **Original limitation** — Excessive pharmacy workflow
- **Proposed solution** — Reduce unnecessary data entry, introduce reusable verified templates and optimize review efficiency without removing safety gates.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Fictional clarification and reviewed clip import shortcuts.
- **Modified files** — apps/workstation/src/Counter.tsx
- **Tests** — —
- **Evidence** — apps/workstation/src/Counter.tsx
- **Residual risk** — Full acceptance outstanding for excessive pharmacy workflow
- **Blocker** — —
- **Next action** — Reduce unnecessary data entry, introduce reusable verified templates and optimize review efficiency without removing safety gates.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — apps/workstation/src/Counter.tsx
- **Required test** — AT-LIM-112
- **Acceptance** — Reduce unnecessary data entry, introduce reusable verified templates and optimize review efficiency without removing safety gates.
- **Human approval** — Design and QA
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-113 · Missing pharmacist approval

- **Category** — Clinical and commercial readiness
- **Original limitation** — Missing pharmacist approval
- **Proposed solution** — Implement verifiable professional review workflows and evidence records. Obtain genuine independent approval before clinical use.
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Versioned staff review and approval without verified credentials.
- **Modified files** — server/app.py
- **Tests** — —
- **Evidence** — server/app.py
- **Residual risk** — Full acceptance outstanding for missing pharmacist approval
- **Blocker** — BLK-002
- **Next action** — Implement verifiable professional review workflows and evidence records. Obtain genuine independent approval before clinical use.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/app.py
- **Required test** — AT-LIM-113
- **Acceptance** — Implement verifiable professional review workflows and evidence records. Obtain genuine independent approval before clinical use.
- **Human approval** — Clinical governance board
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-114 · Missing patient studies

- **Category** — Clinical and commercial readiness
- **Original limitation** — Missing patient studies
- **Proposed solution** — Create a supervised usability-study protocol, participant consent flow and unbiased data-collection tools. Actual recruitment and evaluation require appropriate external approval.
- **Priority** — P2
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Initial supervised study outline.
- **Modified files** — README.md
- **Tests** — —
- **Evidence** — README.md
- **Residual risk** — Full acceptance outstanding for missing patient studies
- **Blocker** — BLK-002
- **Next action** — Create a supervised usability-study protocol, participant consent flow and unbiased data-collection tools. Actual recruitment and evaluation require appropriate external approval.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — README.md
- **Required test** — AT-LIM-114
- **Acceptance** — Create a supervised usability-study protocol, participant consent flow and unbiased data-collection tools. Actual recruitment and evaluation require appropriate external approval.
- **Human approval** — Clinical governance board
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-115 · Regulatory uncertainty

- **Category** — Clinical and commercial readiness
- **Original limitation** — Regulatory uncertainty
- **Proposed solution** — Document intended use, claims, risk classification questions and applicable medical-software regulatory considerations. Obtain qualified regulatory review.
- **Priority** — P3
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Fictional-use restriction documented.
- **Modified files** — README.md
- **Tests** — —
- **Evidence** — README.md
- **Residual risk** — Full acceptance outstanding for regulatory uncertainty
- **Blocker** — BLK-005
- **Next action** — Document intended use, claims, risk classification questions and applicable medical-software regulatory considerations. Obtain qualified regulatory review.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — README.md
- **Required test** — AT-LIM-115
- **Acceptance** — Document intended use, claims, risk classification questions and applicable medical-software regulatory considerations. Obtain qualified regulatory review.
- **Human approval** — Clinical governance board
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-116 · Data-protection uncertainty

- **Category** — Clinical and commercial readiness
- **Original limitation** — Data-protection uncertainty
- **Proposed solution** — Develop a privacy impact assessment and evaluate applicable Indian DPDP requirements, including relevant commencement dates and obligations.
- **Priority** — P3
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for data-protection uncertainty
- **Blocker** — BLK-005
- **Next action** — Develop a privacy impact assessment and evaluate applicable Indian DPDP requirements, including relevant commencement dates and obligations.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — README.md
- **Required test** — AT-LIM-116
- **Acceptance** — Develop a privacy impact assessment and evaluate applicable Indian DPDP requirements, including relevant commencement dates and obligations.
- **Human approval** — Clinical governance board
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-117 · ElevenLabs commercial restrictions

- **Category** — Clinical and commercial readiness
- **Original limitation** — ElevenLabs commercial restrictions
- **Proposed solution** — Add provider-license checks, attribution controls and professionally recorded offline audio alternatives.
- **Priority** — P3
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Demo attribution and local WAV option.
- **Modified files** — server/voice.py, docs/providers.md
- **Tests** — —
- **Evidence** — server/voice.py, docs/providers.md
- **Residual risk** — Full acceptance outstanding for elevenlabs commercial restrictions
- **Blocker** — BLK-005
- **Next action** — Add provider-license checks, attribution controls and professionally recorded offline audio alternatives.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — server/voice.py, docs/providers.md
- **Required test** — AT-LIM-117
- **Acceptance** — Add provider-license checks, attribution controls and professionally recorded offline audio alternatives.
- **Human approval** — Clinical governance board
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-118 · External provider dependencies

- **Category** — Clinical and commercial readiness
- **Original limitation** — External provider dependencies
- **Proposed solution** — Document provider-specific consent requirements, data processing, licensing, quotas and alternatives.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Eligibility flags, synthetic inputs and provider notes.
- **Modified files** — docs/providers.md
- **Tests** — —
- **Evidence** — docs/providers.md
- **Residual risk** — Full acceptance outstanding for external provider dependencies
- **Blocker** — —
- **Next action** — Document provider-specific consent requirements, data processing, licensing, quotas and alternatives.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — docs/providers.md
- **Required test** — AT-LIM-118
- **Acceptance** — Document provider-specific consent requirements, data processing, licensing, quotas and alternatives.
- **Human approval** — Clinical governance board
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-119 · Unproven zero-cost sustainability

- **Category** — Clinical and commercial readiness
- **Original limitation** — Unproven zero-cost sustainability
- **Proposed solution** — Create a transparent cost model distinguishing zero-cash development from operational expenditure.
- **Priority** — P3
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Zero-cash demo boundaries documented.
- **Modified files** — docs/providers.md
- **Tests** — —
- **Evidence** — docs/providers.md
- **Residual risk** — Full acceptance outstanding for unproven zero-cost sustainability
- **Blocker** — —
- **Next action** — Create a transparent cost model distinguishing zero-cash development from operational expenditure.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — c219fa7c305a339140980dd0060a43ee2b2d85a0
- **Expected files** — docs/providers.md
- **Required test** — AT-LIM-119
- **Acceptance** — Create a transparent cost model distinguishing zero-cash development from operational expenditure.
- **Human approval** — Clinical governance board
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## LIM-120 · Missing hospital adoption model

- **Category** — Clinical and commercial readiness
- **Original limitation** — Missing hospital adoption model
- **Proposed solution** — Create a realistic hospital deployment, staff onboarding, maintenance, support and clinical ownership strategy.
- **Priority** — P3
- **Dependencies** — LIM-115, LIM-116
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Full acceptance outstanding for missing hospital adoption model
- **Blocker** — —
- **Next action** — Create a realistic hospital deployment, staff onboarding, maintenance, support and clinical ownership strategy.
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — README.md
- **Required test** — AT-LIM-120
- **Acceptance** — Create a realistic hospital deployment, staff onboarding, maintenance, support and clinical ownership strategy.
- **Human approval** — Clinical governance board
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-001 · Wrong patient selected by staff.

- **Category** — Safety hazard
- **Original limitation** — Wrong patient selected by staff.
- **Proposed solution** — Require positive match and bind case
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Each case is bound to one patient row that stores only a short label and salted scrypt hashes of the full name and a second identifier. Release requires both identifiers, an explicit staff confirmation, the selected patient context and the current case version. Duplicate names and reused identifiers block the release. Every release freezes a handoff row with the revision and manifest hash, and the panel marks it stale after a newer issue. Signed manifests carry the patient binding; returns and device pairing reject a package for another patient. Release authorisation is written to the audit trail.
- **Modified files** — server/patients.py, server/003.sql, server/app.py, server/returns.py, server/bundle.py, server/store.py, contracts/manifest-v1.schema.json, apps/workstation/src/PatientRelease.tsx, apps/workstation/src/Counter.tsx
- **Tests** — T-PATIENT
- **Evidence** — server/test_patient.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — The gate still depends on staff reading the selected label carefully, and the prototype has one case per clinic, so a real shared queue is not exercised. Hashes protect the stored identifiers but not a compromised workstation. No independent clinical or usability review.
- **Blocker** — —
- **Next action** — Reject unbound case migration and protect identity keys
- **Last updated** — 2026-12-14T23:42:02+05:30
- **Responsible agent** — Buffy
- **Commit** — —
- **Expected files** — server/app.py, server/patients.py, server/003.sql, apps/workstation/src/PatientRelease.tsx
- **Required test** — AT-CRIT-001
- **Acceptance** — Simulate shared queue. Verify two identifiers before release and freeze handoff.
- **Human approval** — Clinical safety and security leads
- **Cause** — Shared queue
- **Harm** — Instructions reach another patient
- **Detection** — Two identifiers before release
- **Mitigation** — Freeze handoff
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-AUTH-1'], 'end_to_end': ['T3-STAFF-1'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-002 · Incorrect medication-plan association.

- **Category** — Safety hazard
- **Original limitation** — Incorrect medication-plan association.
- **Proposed solution** — Check signed subject and issuer
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Reject mismatched return and revision binding. Verify receipt, alert on stale withdrawal and revoke devices.
- **Modified files** — server/returns.py, server/test_alignment.py, scripts/avd_proof.py
- **Tests** — T3-MERGE-1
- **Evidence** — server/returns.py, server/test_alignment.py, scripts/avd_proof.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Manual transfer. No automatic delivery or physical acceptance.
- **Blocker** — —
- **Next action** — Manual transfer. No automatic delivery or physical acceptance.
- **Last updated** — 2026-12-14T23:49:58+05:30
- **Responsible agent** — Buffy
- **Commit** — —
- **Expected files** — server/bundle.py, server/app.py
- **Required test** — AT-CRIT-002
- **Acceptance** — Simulate wrong revision pointer. Verify case and revision mismatch and reconcile latest signed receipt.
- **Human approval** — Clinical safety and security leads
- **Cause** — Wrong revision pointer
- **Harm** — Wrong instructions
- **Detection** — Case and revision mismatch
- **Mitigation** — Reconcile latest signed receipt
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-MERGE-1'], 'end_to_end': ['T3-STAFF-2', 'T3-PROOF-1'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-003 · Correct drug but wrong formulation.

- **Category** — Safety hazard
- **Original limitation** — Correct drug but wrong formulation.
- **Proposed solution** — Bind formulation and images
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Synthetic product gate now blocks review, export and release on unknown or mismatched codes and validates the exact approval record.
- **Modified files** — server/product.py, server/app.py, server/test_product.py, apps/workstation/src/Counter.tsx
- **Tests** — T3-PRODUCT-1
- **Evidence** — server/product.py, server/app.py, server/test_product.py, apps/workstation/src/Counter.tsx, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Limited to the closed, fictional tablet workflow. Clinical language, real products and physical packs require independent validation.
- **Blocker** — —
- **Next action** — Limited to the closed, fictional tablet workflow. Clinical language, real products and physical packs require independent validation.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Buffy
- **Commit** — —
- **Expected files** — server/product.py, server/app.py, server/professionals.py, apps/workstation/src/Counter.tsx, server/test_product.py
- **Required test** — AT-CRIT-003
- **Acceptance** — No review on uncertain product. Subsequent quarantine blocks older exports. Preserve signed withdrawal and test a corrected match.
- **Human approval** — Clinical safety and security leads
- **Cause** — Look-alike product
- **Harm** — Unintended formulation
- **Detection** — Compare product attributes
- **Mitigation** — Quarantine uncertain product
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-PRODUCT-1'], 'end_to_end': ['T3-STAFF-4'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-004 · Duplicate patient records.

- **Category** — Safety hazard
- **Original limitation** — Duplicate patient records.
- **Proposed solution** — Unique organization patient key
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Both names and identical hospital number verified, separate membership and ten-minute bound request, invalidate stale cases.
- **Modified files** — server/app.py, server/test_duplicate_merge.py, apps/workstation/src/Governance.tsx
- **Tests** — T3-MERGE-1
- **Evidence** — server/app.py, server/test_duplicate_merge.py, apps/workstation/src/Governance.tsx, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Fictional records only. Existing signed history cannot be merged. Verify identity governance externally.
- **Blocker** — —
- **Next action** — Fictional records only. Existing signed history cannot be merged. Verify identity governance externally.
- **Last updated** — 2026-12-14T23:49:58+05:30
- **Responsible agent** — Buffy
- **Commit** — —
- **Expected files** — server/app.py, apps/workstation/src/Governance.tsx, scripts/ui_fixture.py, server/test_duplicate_merge.py, apps/workstation/browser-test.mjs
- **Required test** — AT-CRIT-004
- **Acceptance** — Refuse unmatched pairs, same-actor confirmation, stale proposals and signed sources. Verify two staff via Edge.
- **Human approval** — Clinical safety and security leads
- **Cause** — Duplicate demographic entry
- **Harm** — Split history
- **Detection** — Duplicate identity review
- **Mitigation** — Supervised merge
- **Owner** — Security owner
- **Verification** — {'automated': ['T3-MERGE-1'], 'end_to_end': ['T3-STAFF-2'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-005 · Unauthorized medication changes.

- **Category** — Safety hazard
- **Original limitation** — Unauthorized medication changes.
- **Proposed solution** — Step-up verification for changes
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Reauthorize staff after acquiring the write lock. Validate expiry, role, session, clinic, version and display audit events.
- **Modified files** — server/app.py, server/operations.py, server/test_identity.py
- **Tests** — T3-MERGE-1
- **Evidence** — server/app.py, server/operations.py, server/test_identity.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Independent access review and session hardening still required.
- **Blocker** — —
- **Next action** — Independent access review and session hardening still required.
- **Last updated** — 2026-12-14T23:49:58+05:30
- **Responsible agent** — Buffy
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-005
- **Acceptance** — Simulate stolen staff session. Verify version and role check and revoke and investigate.
- **Human approval** — Clinical safety and security leads
- **Cause** — Stolen staff session
- **Harm** — Altered instructions
- **Detection** — Version and role check
- **Mitigation** — Revoke and investigate
- **Owner** — Security owner
- **Verification** — {'automated': ['T3-MERGE-1'], 'end_to_end': ['T3-STAFF-2'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-006 · False professional attestations.

- **Category** — Safety hazard
- **Original limitation** — False professional attestations.
- **Proposed solution** — Independent signed review
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Fictional independent registry, separate reviewer and issuer, suspend and expire accounts, bind evidence to signed revision.
- **Modified files** — server/professionals.py, server/004.sql, server/app.py, server/bundle.py, apps/workstation/src/Governance.tsx
- **Tests** — T3-AUTH-1
- **Evidence** — server/test_roster.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Only the simulation is verified. Requires real credential source, independent key management and security review.
- **Blocker** — —
- **Next action** — Only the simulation is verified. Requires real credential source, independent key management and security review.
- **Last updated** — 2026-12-14T23:42:02+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/004.sql, server/professionals.py, server/app.py, server/bundle.py, server/test_roster.py, apps/workstation/src/Counter.tsx
- **Required test** — AT-CRIT-006
- **Acceptance** — No self-verification, no expired or unauthorized issuers, bind roster snapshot, independent reviewer and explicit simulation, check cross-clinic denial and staff browser flow.
- **Human approval** — Clinical safety and security leads
- **Cause** — Checkbox mistaken for credentials
- **Harm** — Unqualified approval
- **Detection** — Verify role roster
- **Mitigation** — Suspend issuance
- **Owner** — Security owner
- **Verification** — {'automated': ['T3-AUTH-1'], 'end_to_end': ['T3-STAFF-1'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-007 · Contradictory source documents.

- **Category** — Safety hazard
- **Original limitation** — Contradictory source documents.
- **Proposed solution** — Require attributed resolution
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Separate source guards and contradiction checks hold unrecognized clauses even after clarification.
- **Modified files** — server/domain.py, server/test_source_guard.py
- **Tests** — T3-PRODUCT-1
- **Evidence** — server/domain.py, server/test_source_guard.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Limited to the closed, fictional tablet workflow. Clinical language, real products and physical packs require independent validation.
- **Blocker** — —
- **Next action** — Limited to the closed, fictional tablet workflow. Clinical language, real products and physical packs require independent validation.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py, scripts/benchmarks.py, server/test_source_guard.py
- **Required test** — AT-CRIT-007
- **Acceptance** — Unknown or negative wording cannot be cleared by clarification alone. Freeze baseline labels and measure abstention and source spans.
- **Human approval** — Clinical safety and security leads
- **Cause** — Discordant notes
- **Harm** — Wrong schedule
- **Detection** — Cross-source comparison
- **Mitigation** — Send to prescriber
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-PRODUCT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-008 · AI hallucinations presented with high confidence.

- **Category** — Safety hazard
- **Original limitation** — AI hallucinations presented with high confidence.
- **Proposed solution** — Reject unsupported fields
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Every extracted field must point at a matching source span. A proposed model value is kept only when a span supports it; otherwise it is refused with an untraceable issue that asks for manual transcription. A reconciliation note cannot clear an unsupported value. The guard is tested directly but is not yet wired to a hosted model, because no hosted model is enabled. Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.
- **Modified files** — server/domain.py, server/test_truth.py, scripts/tracking.py, scripts/release_scope.py, server/app.py, server/professionals.py, server/documents.py, server/scan_worker.py, server/test_prediction_guard.py, server/test_completeness.py, server/test_documents.py, ml/inference.py, requirements.lock, apps/workstation/browser-test.mjs, apps/workstation/src/Counter.tsx, apps/workstation/src/DocumentReview.tsx, apps/workstation/src/staff.css
- **Tests** — V4-ALIGN
- **Evidence** — server/test_truth.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Blocker** — —
- **Next action** — Retain regression coverage. Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Last updated** — 2026-12-15T07:24:56+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-CRIT-008
- **Acceptance** — Simulate untraceable model field. Verify check matching span and manual transcription.
- **Human approval** — Clinical safety and security leads
- **Cause** — Untraceable model field
- **Harm** — Fabricated dose
- **Detection** — Check matching span
- **Mitigation** — Manual transcription
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-TRUTH-1', 'T3-V9-1', 'V4-ALIGN'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-009 · Prescription clarification that accidentally overwrites other valid instructions.

- **Category** — Safety hazard
- **Original limitation** — Prescription clarification that accidentally overwrites other valid instructions.
- **Proposed solution** — Require explicit reconciled change
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — The clarification diff names every source field it drops or changes with the original quote, and the signer must record a reconciliation note. A reviewer can now restore the original source text in one action: the clarification is dropped, the review is cleared, the previous text is kept in the audit trail and the source diff disappears. The plan then has to be reviewed again.
- **Modified files** — server/domain.py, server/app.py, apps/workstation/src/Counter.tsx, server/test_completeness.py
- **Tests** — T-RECONCILE, AT-CRIT-009
- **Evidence** — server/test_completeness.py, server/test_reconcile.py
- **Residual risk** — The restore clears the clarification; staff must still correct any field that the source does not support. The restore button was not viewed in a browser.
- **Blocker** — —
- **Next action** — View the restore action in the isolated browser suite.
- **Last updated** — 2026-12-15T02:21:30+05:30
- **Responsible agent** — Buffy
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-CRIT-009
- **Acceptance** — Simulate replacement text loses facts. Verify compare unaffected fields and restore original evidence.
- **Human approval** — Clinical safety and security leads
- **Cause** — Replacement text loses facts
- **Harm** — Omitted dates or food
- **Detection** — Compare unaffected fields
- **Mitigation** — Restore original evidence
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T-RECONCILE', 'T3-COMP-1', 'T3-V10-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-010 · Misinterpreted negative statements.

- **Category** — Safety hazard
- **Original limitation** — Misinterpreted negative statements.
- **Proposed solution** — Reject unmapped wording
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Negative-phrase, omission and hold regression set. Approvals require a fresh supported source.
- **Modified files** — server/domain.py, server/test_source_guard.py
- **Tests** — T3-PRODUCT-1
- **Evidence** — server/domain.py, server/test_source_guard.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Limited to the closed, fictional tablet workflow. Clinical language, real products and physical packs require independent validation.
- **Blocker** — —
- **Next action** — Limited to the closed, fictional tablet workflow. Clinical language, real products and physical packs require independent validation.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-CRIT-010
- **Acceptance** — Simulate negation ignored. Verify negative phrase challenge and clarify intent.
- **Human approval** — Clinical safety and security leads
- **Cause** — Negation ignored
- **Harm** — Old medicine remains active
- **Detection** — Negative phrase challenge
- **Mitigation** — Clarify intent
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-PRODUCT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-011 · Unresolved instructions hidden by a successful extraction score.

- **Category** — Safety hazard
- **Original limitation** — Unresolved instructions hidden by a successful extraction score.
- **Proposed solution** — Block incomplete release
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Every case view now carries a per-field completeness report for pack, amount, time, food, start and end, with a count and an average. Release is blocked by any unresolved required field, and the review tab names each one. The average score is shown beside the list so it cannot hide a single missing field. Added local raster OCR for JPEG, PNG and PDF with line regions, exact typed evidence and explicit uncertainty. The evaluation adapter separates raw predictions from supported values. Only a roster-authorized reviewer can store a short-lived, session-bound preview after a two-identifier check. The draft clears prior fields and review. Verified text and trace are bound into authorization.
- **Modified files** — server/domain.py, server/app.py, apps/workstation/src/Counter.tsx, server/test_completeness.py, scripts/tracking.py, scripts/release_scope.py, server/professionals.py, server/documents.py, server/scan_worker.py, server/test_prediction_guard.py, server/test_documents.py, ml/inference.py, requirements.lock, apps/workstation/browser-test.mjs, apps/workstation/src/DocumentReview.tsx, apps/workstation/src/staff.css
- **Tests** — V4-EDGE-DOCUMENT
- **Evidence** — server/test_completeness.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Blocker** — —
- **Next action** — Retain regression coverage. Fictional English text only. The OCR subprocess has byte, pixel, page, concurrency and time limits but no OS sandbox. Humans must inspect all source lines. No hosted model or independent clinical accuracy result. Existing service on port 8766 was not replaced.
- **Last updated** — 2026-12-15T07:24:56+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-CRIT-011
- **Acceptance** — Simulate aggregate confidence. Verify per-field completeness and display unresolved fields.
- **Human approval** — Clinical safety and security leads
- **Cause** — Aggregate confidence
- **Harm** — Missing critical instruction
- **Detection** — Per-field completeness
- **Mitigation** — Display unresolved fields
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-COMP-1', 'T3-V10-1', 'V4-ALIGN', 'V4-OCR'], 'end_to_end': ['V4-EDGE-DOCUMENT'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-012 · Incorrect decimal points or measurement units.

- **Category** — Safety hazard
- **Original limitation** — Incorrect decimal points or measurement units.
- **Proposed solution** — Reject unrecognized quantities and notation
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Reject decimal and fraction suffixes and unsupported units. Strict integers only.
- **Modified files** — server/domain.py, server/test_source_guard.py
- **Tests** — T3-PRODUCT-1
- **Evidence** — server/domain.py, server/test_source_guard.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Limited to the closed, fictional tablet workflow. Clinical language, real products and physical packs require independent validation.
- **Blocker** — —
- **Next action** — Limited to the closed, fictional tablet workflow. Clinical language, real products and physical packs require independent validation.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-CRIT-012
- **Acceptance** — Simulate lossy coercion. Verify strict type and unit checks and verify source.
- **Human approval** — Clinical safety and security leads
- **Cause** — Lossy coercion
- **Harm** — Wrong amount
- **Detection** — Strict type and unit checks
- **Mitigation** — Verify source
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-PRODUCT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-013 · Sound files referring to a previous medication revision.

- **Category** — Safety hazard
- **Original limitation** — Sound files referring to a previous medication revision.
- **Proposed solution** — Bind exact draft, dates, clock, case and media
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Sealed media, cue scripts, case and saved draft checked during approval. Added duration, weekdays and multiple daily times to the fictional transition comparison. The staff interface compares previous and current lines and displays exercise drafts. Authenticated patient-facing paths validate the stored revision signature and its clinical fields before returning media, handing off a plan or accepting a return.
- **Modified files** — server/app.py, server/bundle.py, server/test_safety.py, server/operations.py, server/returns.py, server/transitions.py, server/test_alignment.py, server/test_pack_views.py, server/test_patient.py, server/test_transitions.py, contracts/transition-v2.schema.json, apps/workstation/src/Counter.tsx, apps/workstation/src/TransitionReview.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — T-SAFE-1
- **Evidence** — server/test_safety.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Multi-medication comparison and exercises remain read-only staff tools. Android issuance still supports one active medication. Independent clinical and cryptographic reviews and physical-device testing remain pending.
- **Blocker** — —
- **Next action** — Extend the transition model to a separately versioned, professionally reviewed multi-medication release contract and verify Android import without weakening v1 compatibility. Keep the training comparison non-issuable until the signed contract and consumer checks pass.
- **Last updated** — 2026-12-15T08:36:36+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/bundle.py
- **Required test** — AT-CRIT-013
- **Acceptance** — Simulate incomplete context hash. Verify recompute binding on review and issue and require fresh review.
- **Human approval** — Clinical safety and security leads
- **Cause** — Incomplete context hash
- **Harm** — Conflicting spoken guidance
- **Detection** — Recompute binding on review and issue
- **Mitigation** — Require fresh review
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T-SAFE-1', 'V4-TRANSITION-INTEGRITY'], 'end_to_end': ['V4-TRANSITION-EDGE'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-014 · Incorrect date or clock interpretation.

- **Category** — Safety hazard
- **Original limitation** — Incorrect date or clock interpretation.
- **Proposed solution** — Require explicit timing policy
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — The device compares the wall clock with the monotonic clock on each reconcile. A backward move or a jump over ten minutes cancels the alarm, records a clock hold and shows the reason. A reboot freezes the trusted reference and keeps a hold that staff must clear. Staff can confirm the time from the reminder panel; this writes a new reference and re-arms one alarm. A change outside the approved zone cancels the reminder without claiming a clock fault. Unreadable start or end dates suspend scheduling instead of crashing. Made staff confirmation mandatory after clock jumps, checked clock reliability again at alarm delivery, guarded invalid dates and disabled notification channels. Consolidated guarded DoseV3 journeys with allowlisted preferences and restoration checks. Added the V4 scope and readiness renderer.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt, apps/android/app/src/test/java/org/techphantoms/dose/ClockTest.kt, scripts/clock_journey.py, scripts/clock_restart.py, scripts/tracking.py, scripts/release_scope.py
- **Tests** — V4-CLOCK-ZONE
- **Evidence** — artifacts/v3-clock-backward.png, artifacts/v3-clock-forward.png, apps/android/app/src/test/java/org/techphantoms/dose/ClockTest.kt, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Separate clock and timezone runs. No physical-device, vendor power-management or delivery guarantee. The clock is device-relative, not independently trusted.
- **Blocker** — —
- **Next action** — Retain regression coverage. Separate clock and timezone runs. No physical-device, vendor power-management or delivery guarantee. The clock is device-relative, not independently trusted.
- **Last updated** — 2026-12-15T07:21:55+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-CRIT-014
- **Acceptance** — Simulate clock conversion. Verify check clock and zone and suspend scheduling for review.
- **Human approval** — Clinical safety and security leads
- **Cause** — Clock conversion
- **Harm** — Mistimed cue
- **Detection** — Check clock and zone
- **Mitigation** — Suspend scheduling for review
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-CLOCK-1', 'T3-CLOCK-2', 'V4-CLOCK-JVM'], 'end_to_end': ['T3-CLOCK-2', 'V4-CLOCK-DEVICE', 'V4-CLOCK-ZONE'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-015 · Patient changing their medication without professional approval.

- **Category** — Safety hazard
- **Original limitation** — Patient changing their medication without professional approval.
- **Proposed solution** — Isolate attempts from prescribing
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Unreviewed plan change if safeguards fail.
- **Blocker** — —
- **Next action** — Isolate attempts from prescribing
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-015
- **Acceptance** — Simulate editable rehearsal. Verify compare plan hashes and show current approved record.
- **Human approval** — Clinical safety and security leads
- **Cause** — Editable rehearsal
- **Harm** — Unreviewed plan change
- **Detection** — Compare plan hashes
- **Mitigation** — Show current approved record
- **Owner** — Clinical safety lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-016 · Patient believing the software replaces a doctor or pharmacist.

- **Category** — Safety hazard
- **Original limitation** — Patient believing the software replaces a doctor or pharmacist.
- **Proposed solution** — Show professional review boundaries
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Delayed human help if safeguards fail.
- **Blocker** — —
- **Next action** — Show professional review boundaries
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-016
- **Acceptance** — Simulate misleading claims. Verify comprehension interview and offer assisted counselling.
- **Human approval** — Clinical safety and security leads
- **Cause** — Misleading claims
- **Harm** — Delayed human help
- **Detection** — Comprehension interview
- **Mitigation** — Offer assisted counselling
- **Owner** — Clinical safety lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-017 · Critical reminders not delivered.

- **Category** — Safety hazard
- **Original limitation** — Critical reminders not delivered.
- **Proposed solution** — Explain inexact scheduling
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Missed cue if safeguards fail.
- **Blocker** — —
- **Next action** — Explain inexact scheduling
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-CRIT-017
- **Acceptance** — Simulate muted device or permission denied. Verify check notification state and offer alternative support.
- **Human approval** — Clinical safety and security leads
- **Cause** — Muted device or permission denied
- **Harm** — Missed cue
- **Detection** — Check notification state
- **Mitigation** — Offer alternative support
- **Owner** — Clinical safety lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-018 · Medication withdrawal not acknowledged.

- **Category** — Safety hazard
- **Original limitation** — Medication withdrawal not acknowledged.
- **Proposed solution** — Log signed withdrawal and follow-up
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Obsolete guidance if safeguards fail.
- **Blocker** — —
- **Next action** — Log signed withdrawal and follow-up
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-018
- **Acceptance** — Simulate unreachable installation. Verify track pending receipt and escalate unreachable patient.
- **Human approval** — Clinical safety and security leads
- **Cause** — Unreachable installation
- **Harm** — Obsolete guidance
- **Detection** — Track pending receipt
- **Mitigation** — Escalate unreachable patient
- **Owner** — Clinical safety lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-019 · Physical packaging and virtual image mismatch.

- **Category** — Safety hazard
- **Original limitation** — Physical packaging and virtual image mismatch.
- **Proposed solution** — Verify current pack revision
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — No implementation identified for this requirement. Added two-sided replacement capture with image bounds, metadata stripping, fictional identifier check, batch and expiry, label review, quarantine, and an enforced paired-view requirement after capture. Rechecked both digests before issuance and handoff. Browser rehearsal uses revision images and blocks withdrawn, superseded and unverified media.
- **Modified files** — server/app.py, server/product.py, server/bundle.py, server/pack_capture.py, server/test_pack_views.py, apps/workstation/src/PackViews.tsx, apps/workstation/src/Counter.tsx, apps/workstation/src/Practice.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — —
- **Evidence** — docs/transformation/TEST_RESULTS.md
- **Residual risk** — No real formulary, physical identification or expiry validation. Test pictures exercise transport only. Only the replacement front is on the phone. A v1 offline bundle cannot recheck expiry or receive a disconnected withdrawal. A human must verify both views.
- **Blocker** — —
- **Next action** — Extend the review graph with typed course windows and recurrence, deterministic exercises and a staff comparison workflow. Keep unsupported lines outside the single-line Android signer.
- **Last updated** — 2026-12-15T07:28:15+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-019
- **Acceptance** — Simulate repackaging. Verify compare photos at handoff and reconcile with dispenser.
- **Human approval** — Clinical safety and security leads
- **Cause** — Repackaging
- **Harm** — Wrong product selection
- **Detection** — Compare photos at handoff
- **Mitigation** — Reconcile with dispenser
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-PRODUCT-1', 'V4-PACK-INTEGRITY'], 'end_to_end': ['V4-EDGE-PACK'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-020 · Caregiver impersonation.

- **Category** — Safety hazard
- **Original limitation** — Caregiver impersonation.
- **Proposed solution** — Separate caregiver credentials
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Unauthorized disclosure if safeguards fail.
- **Blocker** — —
- **Next action** — Separate caregiver credentials
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-020
- **Acceptance** — Simulate shared phone. Verify validate consent and role and revoke and audit.
- **Human approval** — Clinical safety and security leads
- **Cause** — Shared phone
- **Harm** — Unauthorized disclosure
- **Detection** — Validate consent and role
- **Mitigation** — Revoke and audit
- **Owner** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-021 · Emergency help requests remaining unnoticed.

- **Category** — Safety hazard
- **Original limitation** — Emergency help requests remaining unnoticed.
- **Proposed solution** — Never claim delivery offline
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Staff follow-up now lists only enrolled signed device practice events that carry a help request or a recorded mismatch. A pharmacist with the review role records the disposition with the case version and the previous audit id, so a second staff member must refresh. Duplicate closure and premature closure are refused. Older-revision results are marked superseded and recomputed against the latest revision, so they leave the current totals without losing history. The response carries localOnly and the panel states that no phone is notified.
- **Modified files** — server/app.py, server/operations.py, apps/workstation/src/Counter.tsx, apps/workstation/src/Intervention.tsx, server/test_intervention.py, apps/workstation/browser-test.mjs
- **Tests** — AT-CRIT-021
- **Evidence** — server/test_intervention.py, artifacts/counter-follow-up.png
- **Residual risk** — A local record is not contact with the person. Urgent escalation still depends on staff reaching a verified telephone number, and no delivery is claimed offline. Nightly staffing and response times are untested.
- **Blocker** — —
- **Next action** — None for engineering. Staff response times and phone escalation remain clinical work.
- **Last updated** — 2026-12-15T00:20:50+05:30
- **Responsible agent** — Buffy
- **Commit** — —
- **Expected files** — server/operations.py, server/app.py, apps/workstation/src/Counter.tsx, server/test_intervention.py
- **Required test** — AT-CRIT-021
- **Acceptance** — Only enrolled signed events can receive staff disposition. Require current role and optimistic event version, reject duplicate closure and preserve historical evidence. Never claim remote delivery.
- **Human approval** — Clinical safety and security leads
- **Cause** — Unsent request
- **Harm** — Delayed intervention
- **Detection** — Explicit delivery state
- **Mitigation** — Provide locally verified backup contact
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-V8-1', 'T3-FOLLOWUP-1'], 'end_to_end': ['T3-WEB-2'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-022 · Lost or stolen shared devices.

- **Category** — Safety hazard
- **Original limitation** — Lost or stolen shared devices.
- **Proposed solution** — Protected storage and local lock
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Private data disclosure if safeguards fail.
- **Blocker** — —
- **Next action** — Protected storage and local lock
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-022
- **Acceptance** — Simulate device loss. Verify device inventory check and revoke on next connection.
- **Human approval** — Clinical safety and security leads
- **Cause** — Device loss
- **Harm** — Private data disclosure
- **Detection** — Device inventory check
- **Mitigation** — Revoke on next connection
- **Owner** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-023 · Corrupted media files.

- **Category** — Safety hazard
- **Original limitation** — Corrupted media files.
- **Proposed solution** — Check content before review and issuance
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Verified content on playback, issue and export. No missing media regeneration at issue. Added duration, weekdays and multiple daily times to the fictional transition comparison. The staff interface compares previous and current lines and displays exercise drafts. Authenticated patient-facing paths validate the stored revision signature and its clinical fields before returning media, handing off a plan or accepting a return.
- **Modified files** — server/bundle.py, server/app.py, server/test_safety.py, server/operations.py, server/returns.py, server/transitions.py, server/test_alignment.py, server/test_pack_views.py, server/test_patient.py, server/test_transitions.py, contracts/transition-v2.schema.json, apps/workstation/src/Counter.tsx, apps/workstation/src/TransitionReview.tsx, apps/workstation/src/staff.css, apps/workstation/browser-test.mjs
- **Tests** — T-SAFE-1
- **Evidence** — server/test_safety.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Multi-medication comparison and exercises remain read-only staff tools. Android issuance still supports one active medication. Independent clinical and cryptographic reviews and physical-device testing remain pending.
- **Blocker** — —
- **Next action** — Extend the transition model to a separately versioned, professionally reviewed multi-medication release contract and verify Android import without weakening v1 compatibility. Keep the training comparison non-issuable until the signed contract and consumer checks pass.
- **Last updated** — 2026-12-15T08:36:36+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/bundle.py
- **Required test** — AT-CRIT-023
- **Acceptance** — Simulate partial file or corruption. Verify check digests and decode and keep last valid revision.
- **Human approval** — Clinical safety and security leads
- **Cause** — Partial file or corruption
- **Harm** — Wrong or silent guide
- **Detection** — Check digests and decode
- **Mitigation** — Keep last valid revision
- **Owner** — Security owner
- **Verification** — {'automated': ['T-SAFE-1', 'V4-TRANSITION-INTEGRITY'], 'end_to_end': ['V4-TRANSITION-EDGE'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-024 · Out-of-order synchronization.

- **Category** — Safety hazard
- **Original limitation** — Out-of-order synchronization.
- **Proposed solution** — Reject conflicting replay
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Rollback or double count if safeguards fail.
- **Blocker** — —
- **Next action** — Reject conflicting replay
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-024
- **Acceptance** — Simulate delayed older event. Verify version and event id comparison and reconcile history.
- **Human approval** — Clinical safety and security leads
- **Cause** — Delayed older event
- **Harm** — Rollback or double count
- **Detection** — Version and event ID comparison
- **Mitigation** — Reconcile history
- **Owner** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-025 · Failed database migrations.

- **Category** — Safety hazard
- **Original limitation** — Failed database migrations.
- **Proposed solution** — Transactional migration with backups
- **Priority** — P0
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Lost records if safeguards fail.
- **Blocker** — —
- **Next action** — Transactional migration with backups
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-025
- **Acceptance** — Simulate incompatible schema. Verify schema check and restore drill and restore to isolated directory.
- **Human approval** — Clinical safety and security leads
- **Cause** — Incompatible schema
- **Harm** — Lost records
- **Detection** — Schema check and restore drill
- **Mitigation** — Restore to isolated directory
- **Owner** — Security owner
- **Verification** — {'automated': ['T3-PRODUCT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-026 · Incorrect recovery from expired or superseded plans.

- **Category** — Safety hazard
- **Original limitation** — Incorrect recovery from expired or superseded plans.
- **Proposed solution** — Require reconciliation before reuse
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Superseded guide returns if safeguards fail.
- **Blocker** — —
- **Next action** — Require reconciliation before reuse
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-026
- **Acceptance** — Simulate stale backup. Verify compare revision floor and staff re-provision.
- **Human approval** — Clinical safety and security leads
- **Cause** — Stale backup
- **Harm** — Superseded guide returns
- **Detection** — Compare revision floor
- **Mitigation** — Staff re-provision
- **Owner** — Security owner
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-027 · Device-clock manipulation.

- **Category** — Safety hazard
- **Original limitation** — Device-clock manipulation.
- **Proposed solution** — Suspend uncertain schedules
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — The device compares the wall clock with the monotonic clock on each reconcile. A backward move or a jump over ten minutes cancels the alarm, records a clock hold and shows the reason. A reboot freezes the trusted reference and keeps a hold that staff must clear. Staff can confirm the time from the reminder panel; this writes a new reference and re-arms one alarm. A change outside the approved zone cancels the reminder without claiming a clock fault. Unreadable start or end dates suspend scheduling instead of crashing. Made staff confirmation mandatory after clock jumps, checked clock reliability again at alarm delivery, guarded invalid dates and disabled notification channels. Consolidated guarded DoseV3 journeys with allowlisted preferences and restoration checks. Added the V4 scope and readiness renderer.
- **Modified files** — apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt, apps/android/app/src/main/java/org/techphantoms/dose/MainActivity.kt, apps/android/app/src/test/java/org/techphantoms/dose/ClockTest.kt, scripts/clock_journey.py, scripts/clock_restart.py, scripts/tracking.py, scripts/release_scope.py
- **Tests** — V4-CLOCK-ZONE
- **Evidence** — artifacts/v3-clock-backward.png, artifacts/v3-clock-forward.png, apps/android/app/src/test/java/org/techphantoms/dose/ClockTest.kt, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Separate clock and timezone runs. No physical-device, vendor power-management or delivery guarantee. The clock is device-relative, not independently trusted.
- **Blocker** — —
- **Next action** — Retain regression coverage. Separate clock and timezone runs. No physical-device, vendor power-management or delivery guarantee. The clock is device-relative, not independently trusted.
- **Last updated** — 2026-12-15T07:21:55+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — apps/android/app/src/main/java/org/techphantoms/dose/Reminder.kt
- **Required test** — AT-CRIT-027
- **Acceptance** — Simulate manual clock change. Verify detect clock jump and obtain reviewed timing.
- **Human approval** — Clinical safety and security leads
- **Cause** — Manual clock change
- **Harm** — Incorrect reminder
- **Detection** — Detect clock jump
- **Mitigation** — Obtain reviewed timing
- **Owner** — Clinical safety lead
- **Verification** — {'automated': ['T3-CLOCK-1', 'T3-CLOCK-2', 'V4-CLOCK-JVM'], 'end_to_end': ['T3-CLOCK-2', 'V4-CLOCK-DEVICE', 'V4-CLOCK-ZONE'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-028 · Model degradation following a provider update.

- **Category** — Safety hazard
- **Original limitation** — Model degradation following a provider update.
- **Proposed solution** — Gate model upgrades
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — New extraction error if safeguards fail.
- **Blocker** — —
- **Next action** — Gate model upgrades
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py
- **Required test** — AT-CRIT-028
- **Acceptance** — Simulate unpinned provider change. Verify frozen regression evaluation and local fallback.
- **Human approval** — Clinical safety and security leads
- **Cause** — Unpinned provider change
- **Harm** — New extraction error
- **Detection** — Frozen regression evaluation
- **Mitigation** — Local fallback
- **Owner** — Clinical safety lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## CRIT-029 · Clinical reference databases becoming outdated.

- **Category** — Safety hazard
- **Original limitation** — Clinical reference databases becoming outdated.
- **Proposed solution** — Mark unavailable when stale
- **Priority** — P0
- **Dependencies** — —
- **Status** — NOT_STARTED
- **Implementation** — No implementation identified for this requirement.
- **Modified files** — —
- **Tests** — —
- **Evidence** — —
- **Residual risk** — Missed interaction if safeguards fail.
- **Blocker** — BLK-003
- **Next action** — Mark unavailable when stale
- **Last updated** — 2026-12-14T22:06:25+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/domain.py
- **Required test** — AT-CRIT-029
- **Acceptance** — Simulate expired reference. Verify reference freshness check and qualified manual review.
- **Human approval** — Clinical safety and security leads
- **Cause** — Expired reference
- **Harm** — Missed interaction
- **Detection** — Reference freshness check
- **Mitigation** — Qualified manual review
- **Owner** — Clinical safety lead
- **Verification** — {'automated': [], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## GAP-001 · Missing repository-wide implementation memory

- **Category** — Continuity
- **Original limitation** — Missing repository-wide implementation memory
- **Proposed solution** — Generate linked records and fail tests on inconsistent counts, status, references or evidence.
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Derived tracker, register, ordered queue, state and handover checked by pytest.
- **Modified files** — scripts/tracking.py, server/test_tracking.py
- **Tests** — T-LEDGER
- **Evidence** — server/test_tracking.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Use --sync after changes. Independent evidence quality remains a human responsibility.
- **Blocker** — —
- **Next action** — Use --sync after changes. Independent evidence quality remains a human responsibility.
- **Last updated** — 2026-12-14T22:07:44+05:30
- **Responsible agent** — Codex
- **Commit** — e4587b8edbb26f520ca2e6c06658185d71e1f002
- **Expected files** — scripts/tracking.py
- **Required test** — AT-GAP-001
- **Acceptance** — Generate linked records and fail tests on inconsistent counts, status, references or evidence.
- **Human approval** — Maintainer
- **Verification** — {'automated': ['T-LEDGER'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## COMP-001 · PictureRx

- **Category** — Comparison
- **Original limitation** — PictureRx
- **Proposed solution** — Document public capabilities and run a matched comparison using fictional cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Cited public documentation mapped to 17 weighted dimensions with unobserved values excluded.
- **Modified files** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Tests** — T3-REPORT-1
- **Evidence** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Residual risk** — Independent matched usability, pricing and operational measurements pending.
- **Blocker** — —
- **Next action** — Independent matched usability, pricing and operational measurements pending.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — docs/COMPETITOR_BENCHMARK.md
- **Required test** — AT-COMP-001
- **Acceptance** — Record public evidence with a source link, verification date, known scope and a reproducible matched task without penalizing missing data.
- **Human approval** — Study lead
- **Verification** — {'automated': ['T3-REPORT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## COMP-002 · Duke PillBox

- **Category** — Comparison
- **Original limitation** — Duke PillBox
- **Proposed solution** — Document public capabilities and run a matched comparison using fictional cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Cited public documentation mapped to 17 weighted dimensions with unobserved values excluded.
- **Modified files** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Tests** — T3-REPORT-1
- **Evidence** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Residual risk** — Independent matched usability, pricing and operational measurements pending.
- **Blocker** — —
- **Next action** — Independent matched usability, pricing and operational measurements pending.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — docs/COMPETITOR_BENCHMARK.md
- **Required test** — AT-COMP-002
- **Acceptance** — Record public evidence with a source link, verification date, known scope and a reproducible matched task without penalizing missing data.
- **Human approval** — Study lead
- **Verification** — {'automated': ['T3-REPORT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## COMP-003 · MayaMD / MayaRED

- **Category** — Comparison
- **Original limitation** — MayaMD / MayaRED
- **Proposed solution** — Document public capabilities and run a matched comparison using fictional cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Cited public documentation mapped to 17 weighted dimensions with unobserved values excluded.
- **Modified files** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Tests** — T3-REPORT-1
- **Evidence** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Residual risk** — Independent matched usability, pricing and operational measurements pending.
- **Blocker** — —
- **Next action** — Independent matched usability, pricing and operational measurements pending.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — docs/COMPETITOR_BENCHMARK.md
- **Required test** — AT-COMP-003
- **Acceptance** — Record public evidence with a source link, verification date, known scope and a reproducible matched task without penalizing missing data.
- **Human approval** — Study lead
- **Verification** — {'automated': ['T3-REPORT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## COMP-004 · FDB Meducation

- **Category** — Comparison
- **Original limitation** — FDB Meducation
- **Proposed solution** — Document public capabilities and run a matched comparison using fictional cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Cited public documentation mapped to 17 weighted dimensions with unobserved values excluded.
- **Modified files** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Tests** — T3-REPORT-1
- **Evidence** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Residual risk** — Independent matched usability, pricing and operational measurements pending.
- **Blocker** — —
- **Next action** — Independent matched usability, pricing and operational measurements pending.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — docs/COMPETITOR_BENCHMARK.md
- **Required test** — AT-COMP-004
- **Acceptance** — Record public evidence with a source link, verification date, known scope and a reproducible matched task without penalizing missing data.
- **Human approval** — Study lead
- **Verification** — {'automated': ['T3-REPORT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## COMP-005 · Smart About Medications

- **Category** — Comparison
- **Original limitation** — Smart About Medications
- **Proposed solution** — Document public capabilities and run a matched comparison using fictional cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Cited public documentation mapped to 17 weighted dimensions with unobserved values excluded.
- **Modified files** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Tests** — T3-REPORT-1
- **Evidence** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Residual risk** — Independent matched usability, pricing and operational measurements pending.
- **Blocker** — —
- **Next action** — Independent matched usability, pricing and operational measurements pending.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — docs/COMPETITOR_BENCHMARK.md
- **Required test** — AT-COMP-005
- **Acceptance** — Record public evidence with a source link, verification date, known scope and a reproducible matched task without penalizing missing data.
- **Human approval** — Study lead
- **Verification** — {'automated': ['T3-REPORT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## COMP-006 · Medisafe

- **Category** — Comparison
- **Original limitation** — Medisafe
- **Proposed solution** — Document public capabilities and run a matched comparison using fictional cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Cited public documentation mapped to 17 weighted dimensions with unobserved values excluded.
- **Modified files** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Tests** — T3-REPORT-1
- **Evidence** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Residual risk** — Independent matched usability, pricing and operational measurements pending.
- **Blocker** — —
- **Next action** — Independent matched usability, pricing and operational measurements pending.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — docs/COMPETITOR_BENCHMARK.md
- **Required test** — AT-COMP-006
- **Acceptance** — Record public evidence with a source link, verification date, known scope and a reproducible matched task without penalizing missing data.
- **Human approval** — Study lead
- **Verification** — {'automated': ['T3-REPORT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## COMP-007 · MyTherapy

- **Category** — Comparison
- **Original limitation** — MyTherapy
- **Proposed solution** — Document public capabilities and run a matched comparison using fictional cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Cited public documentation mapped to 17 weighted dimensions with unobserved values excluded.
- **Modified files** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Tests** — T3-REPORT-1
- **Evidence** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Residual risk** — Independent matched usability, pricing and operational measurements pending.
- **Blocker** — —
- **Next action** — Independent matched usability, pricing and operational measurements pending.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — docs/COMPETITOR_BENCHMARK.md
- **Required test** — AT-COMP-007
- **Acceptance** — Record public evidence with a source link, verification date, known scope and a reproducible matched task without penalizing missing data.
- **Human approval** — Study lead
- **Verification** — {'automated': ['T3-REPORT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## COMP-008 · ScripTalk

- **Category** — Comparison
- **Original limitation** — ScripTalk
- **Proposed solution** — Document public capabilities and run a matched comparison using fictional cases.
- **Priority** — P1
- **Dependencies** — —
- **Status** — PARTIALLY_IMPLEMENTED
- **Implementation** — Cited public documentation mapped to 17 weighted dimensions with unobserved values excluded.
- **Modified files** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Tests** — T3-REPORT-1
- **Evidence** — docs/COMPETITOR_BENCHMARK.md, server/engineering.py
- **Residual risk** — Independent matched usability, pricing and operational measurements pending.
- **Blocker** — —
- **Next action** — Independent matched usability, pricing and operational measurements pending.
- **Last updated** — 2026-12-14T23:56:31+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — docs/COMPETITOR_BENCHMARK.md
- **Required test** — AT-COMP-008
- **Acceptance** — Record public evidence with a source link, verification date, known scope and a reproducible matched task without penalizing missing data.
- **Human approval** — Study lead
- **Verification** — {'automated': ['T3-REPORT-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## BUG-001 · Guide binding omits reminder clock and course dates

- **Category** — Release
- **Original limitation** — Guide binding omits reminder clock and course dates
- **Proposed solution** — Reject stale narration on schedule change and stale review at issuance.
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Guide-v2 binding and transactional review seal reject stale date, reminder or context changes.
- **Modified files** — server/app.py, server/bundle.py, server/voice.py, server/test_safety.py
- **Tests** — T-SAFE-1
- **Evidence** — server/test_safety.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Human listeners must still verify what each new recording says.
- **Blocker** — —
- **Next action** — Human listeners must still verify what each new recording says.
- **Last updated** — 2026-12-14T22:12:52+05:30
- **Responsible agent** — Codex
- **Commit** — c767e11f5806b9682246dfadfe965f41d2a56ccb
- **Expected files** — server/app.py, server/bundle.py, server/test_safety.py, apps/workstation/src/Counter.tsx
- **Required test** — AT-BUG-001
- **Acceptance** — Block schedule edits and damaged media, reject stale review snapshots and preserve unchanged r4 import.
- **Human approval** — Pharmacist
- **Verification** — {'automated': ['T-SAFE-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## BUG-002 · Boolean and numeric string coercion in the draft amount

- **Category** — Safety
- **Original limitation** — Boolean and numeric string coercion in the draft amount
- **Proposed solution** — Accept only genuine JSON integers in the v1 bounded amount field.
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Strict bounded integers on draft and attempt.
- **Modified files** — server/domain.py, server/test_safety.py
- **Tests** — T-SAFE-1
- **Evidence** — server/test_safety.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Other units unavailable on v1.
- **Blocker** — —
- **Next action** — Other units unavailable on v1.
- **Last updated** — 2026-12-14T22:12:52+05:30
- **Responsible agent** — Codex
- **Commit** — c767e11f5806b9682246dfadfe965f41d2a56ccb
- **Expected files** — server/domain.py, server/test_safety.py
- **Required test** — AT-BUG-002
- **Acceptance** — Accept only genuine JSON integers in the v1 bounded amount field.
- **Human approval** — Safety lead
- **Verification** — {'automated': ['T-SAFE-1'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## BUG-003 · A clarification replaces the entire source during validation

- **Category** — Safety
- **Original limitation** — A clarification replaces the entire source during validation
- **Proposed solution** — Detect silently removed or changed source facts. Require explicit reconciliation.
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — A clarification is diffed field by field against the doctor and pharmacist notes, with the original quote. Each dropped or changed fact blocks review and issue until the reviewer records a reconciliation note of at least 20 characters. The note and its exact fact list are signed into the review seal and written to the audit trail. A negative or unsupported source cannot be cleared by a note.
- **Modified files** — server/domain.py, server/app.py, server/bundle.py, server/test_reconcile.py, apps/workstation/src/Counter.tsx
- **Tests** — T-RECONCILE
- **Evidence** — server/test_reconcile.py, docs/transformation/TEST_RESULTS.md
- **Residual risk** — Only recognised vocabulary is compared. Unmapped wording still relies on the existing unmapped-instruction check and on the reviewer.
- **Blocker** — —
- **Next action** — Extend the source diff to unmapped phrases once the clinical vocabulary is approved.
- **Last updated** — 2026-12-14T22:32:39+05:30
- **Responsible agent** — Buffy
- **Commit** — c767e11f5806b9682246dfadfe965f41d2a56ccb
- **Expected files** — server/domain.py, server/test_safety.py
- **Required test** — AT-BUG-003
- **Acceptance** — Detect silently removed or changed source facts. Require explicit reconciliation.
- **Human approval** — Pharmacist
- **Verification** — {'automated': ['T-RECONCILE'], 'end_to_end': [], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

## BUG-004 · Active package downloadable before patient release

- **Category** — Release
- **Original limitation** — Active package downloadable before patient release
- **Proposed solution** — Require the current matching frozen handoff and patient, case and manifest checks for active export.
- **Priority** — P0
- **Dependencies** — —
- **Status** — VERIFIED
- **Implementation** — Latest revision only and frozen release for active exports, with current withdrawal still available.
- **Modified files** — server/app.py, server/test_roster.py
- **Tests** — T3-AUTH-1
- **Evidence** — server/test_roster.py
- **Residual risk** — Historic exported copies still require device withdrawal.
- **Blocker** — —
- **Next action** — Historic exported copies still require device withdrawal.
- **Last updated** — 2026-12-14T23:42:02+05:30
- **Responsible agent** — Codex
- **Commit** — —
- **Expected files** — server/app.py, apps/workstation/src/Counter.tsx, server/test_patient.py
- **Required test** — AT-BUG-004
- **Acceptance** — Deny premature and superseded download. Allow current frozen handoff and signed withdrawal.
- **Human approval** — Pharmacist
- **Verification** — {'automated': ['T3-AUTH-1'], 'end_to_end': ['T3-STAFF-1'], 'physical_device': [], 'independent_security': [], 'clinical': [], 'regulatory': []}

# Hazard register and triage process

The [generated register](transformation/RISK_REGISTER.md) and [traceability matrix](LIMITATION_TRACEABILITY_MATRIX.md) are the item-level sources. Each CRIT record carries cause, harm, detection, mitigation and ownership. Use Evidence → Engineering evidence → Critical risks to filter records. VERIFIED describes the stated engineering test only.

|Trigger|Immediate containment|Evidence to retain and accountable role|
|---|---|---|
|Wrong patient, unknown pack or altered approval|Hold handoff and isolate the pack. Do not merge signed histories.|Opaque case, revision, decision and event time for pharmacy safety lead|
|Unexpected release, stolen credentials or swapped key|Restrict access, revoke sessions, suspend affected member, preserve encrypted archive. Stop signing.|Signer fingerprint and verification error for security owner|
|Stale phone, ignored help or unacknowledged withdrawal|Route to an authorized person for direct follow-up. Preserve pending state until acknowledgment.|Last receipt revision, status and follow-up disposition for staff lead|
|Audio ambiguity or source contradiction|Block further issue. Require fresh source review and independent language validation.|Reviewed text and media hashes for content owner|

Review at every change and incident. Reproduce with a fictional fixture, add regression, rerun the affected journey, document residual risk and obtain independent sign-off. No probability estimate is supported by patient data. Critical unresolved hazards preclude clinical release.

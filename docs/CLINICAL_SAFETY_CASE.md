# Clinical safety case for a fictional rehearsal

**Decision** · Restrict use to supervised synthetic demonstrations. The system has no authorization to instruct patients. It does not prescribe, identify a real medicine, recommend changes, infer ingestion or provide emergency response.

## Demonstrated claims and limits

|Claim within this build|Evidence|Failure response and residual risk|
|---|---|---|
|Missing or unsupported quantities block the closed tablet workflow|[Source guards](../server/test_source_guard.py), T3-GUARDS-1|Stop and retain the source. Obtain professional clarification. Other languages and real abbreviations remain unvalidated.|
|Review cannot authorize its own issuance|[Roster tests](../server/test_roster.py), T3-AUTH-1|Require current fictional membership and independent issuance. A local administrator can still control both accounts.|
|A mismatched training code prevents release|[Product tests](../server/test_product.py), T3-PRODUCT-1|Set aside the item. Recheck and issue a new signed revision. Manual entry can be wrong. No real physical verification.|
|The two-pack mistake can be distinguished from a corrected attempt|T3-AVD-2 and T3-PROOF-1 in [test results](transformation/TEST_RESULTS.md)|Offer staff intervention for unresolved questions. Retention and human comprehension remain unknown.|
|The counter can detect an acknowledged old revision|T3-STAFF-4|Contact recipient through an authorized process. A disconnected phone may continue to show old guidance.|

Before a pilot the safety lead must identify clinical ownership, approve the intended population, review each open hazard and escalation time, validate data sources, complete language review and authorize the study. No software test constitutes that approval. Apply formal lifecycle risk management with a qualified team using the [ISO 14971 overview](https://www.iso.org/standard/14971). No conformity claim.

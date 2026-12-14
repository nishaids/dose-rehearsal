# Local data and upgrade contract

|SQLite version|Objects and constraints|
|---|---|
|2|[Initial tables](../server/001.sql). Cases carry editable draft, version and review. Revisions store signed bytes and snapshot keyed by case and revision.|
|3|[Device tables](../server/002.sql). One unrevoked fingerprint per case. Return event IDs are unique and link to revisions.|
|4|[Patients](../server/003.sql). UUID, clinic, short label, salt and two digests. Handoffs are unique per case and revision. Unknown legacy cases remain unbound.|
|5|[Professionals](../server/004.sql). Unique subjects, scope, verifier, state, expiry and generation.|
|6|[Identity migration](../server/identity.py). Domain-separated keyed digests, identity key check. No plaintext input needed for migration.|
|7|[Issuer migration](../server/issuer.py). Encrypted PKCS#8 and public binding. Verify prior signatures before association.|

The jobs index uses clinic and descending creation time. Product checks and merge requests live in the audit history. Matching both names and one shared hospital number is mandatory for duplicate confirmation. A request is valid for ten minutes and covers linked versions. Signed source history stays separate. Do not treat this as a general patient matching model.

Back up before changing versions. A missing key is a restore incident. The old application must use the matching pre-upgrade copy. Verify restore, session removal, version, issuer and signature before considering any cutover.

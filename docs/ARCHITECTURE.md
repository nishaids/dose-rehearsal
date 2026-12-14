# Engineering architecture

The React client lazy-loads the Three.js scene. The public story uses the packaged case, saved imagery and a reviewed audio release. The authenticated counter is a separate workflow. Public preview and signed Android transfer have different trust boundaries.

1. FastAPI validates the session, role, clinic and optimistic version. A write transaction rechecks the session. SQLite owns cases, revisions and relationships. Media are addressed by SHA-256.
2. Local extraction provides spans for a fixed fictional vocabulary. Review binds draft, scripts, media, professional membership and checked catalogue item. A distinct issuer signs an active revision or an authorized withdrawal.
3. A two-identifier check freezes active transfer. Android validates against its bundled issuer. The phone signs practice and receipt envelopes, which staff import after comparing the displayed fingerprint.
4. Optional provider work runs in a local job thread. Saved artifacts are evidence, with no automatic medication changes. Current recovery suspends interrupted work.
5. An authenticated evidence view reads [canonical records](transformation/progress.json) and saved benchmark outputs. Public fixture computations are cached by content. No patient data enter this cache.

This is a single-workstation architecture. A multi-site deployment would need transactional server storage, external identity, managed signing and encryption, separate durable queues, audited offline delivery and tested recovery. The [ABDM prescription profile](https://nrces.in/ndhm/fhir/r4/StructureDefinition-PrescriptionRecord-definitions.html) is an interoperability reference. No live connection or conformity is claimed.

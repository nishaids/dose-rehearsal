# Counter API contract

Loopback only. Same-origin browser writes send X-Dose-Action with value local. The HTTP-only strict same-site cookie establishes identity. Invalid input returns 422 without repeating submitted secrets. Missing session, insufficient permission, unavailable case, stale state and throttling return 401, 403, 404, 409 and 429 respectively.

|Operation|Purpose and preconditions|
|---|---|
|POST /api/login and /api/logout|Create or terminate a session. Never expose a stored password.|
|GET /api/me and /api/roster|Return scoped identity and fictional memberships. Registry administrators use POST /api/roster/{account} with generation, action, scope, days and reason.|
|POST /api/sessions/revoke|Account, reason and confirmation. Session removal is clinic scoped.|
|GET or PUT /api/cases/{id}|Read or save versioned draft. Check source issues, reviewed, reviewer, product and packHold before continuing.|
|POST /api/cases/{id}/product|Version and fictional code. A successful HTTP response can contain quarantine=true. Reload after each comparison.|
|POST /api/cases/{id}/review|Version, media hash and listening, language and field attestations. Changed facts require reconciliation.|
|POST /api/cases/{id}/approve or /withdraw|Versioned transaction. Independent issuer required for active plans. Withdrawal remains possible after quarantine.|
|POST /api/cases/{id}/release|Version, patient UUID, full name, second identifier and confirmation. GET /api/cases/{id}/bundle/{revision} serves only the eligible latest release.|
|POST /api/patients/{id}/merge|Stage request or confirm, destination UUID, source label, both names, shared identifier, reason and confirmation. Independent staff required.|
|POST /api/cases/{id}/device and /signed-return|Enrollment requires fingerprint and signed proof. Signed return processing validates the case, manifest and key. DELETE /api/cases/{id}/device/{fingerprint} revokes enrollment.|
|GET /api/engineering|Allowlisted local engineering records for staff. A missing or inconsistent evidence artifact returns 503.|

New signatures can include authorizationSha256 in the [v1 manifest](../contracts/manifest-v1.schema.json). Existing v1 readers remain supported. An archive without fresh release evidence may require reissue. Legacy POST /api/results is explicitly unverified. Do not count it as a device receipt.

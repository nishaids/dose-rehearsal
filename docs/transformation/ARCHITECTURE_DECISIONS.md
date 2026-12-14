# Architecture decisions

## ADR-001 · 2026-12-14 · Accepted · Evidence and recovery

Conversation memory cannot survive a CLI change. Separate manual counters drift. Use docs/transformation/progress.json as the editable state, verbatim master for requirement text and scripts/tracking.py for derived Markdown. Validate links and real results in pytest. The cost is generated diffs and an explicit sync step. A checkpoint names its parent to avoid circular hashes. Store no patient or authentication data. Separate validation gates keep engineering progress from implying clinical approval.

## ADR-002 · 2026-12-14 · Accepted · Compatibility boundary

The currently installed Room importer understands only manifest v1. Extending the signed payload in place could silently change interpretation. Preserve the v1 signer and reader. Keep broader medication modeling in a separate, non-issuable domain until reviewed product identity, professional roles and client parity exist. This duplicates some representations and deliberately withholds clinical activation. Keep local FastAPI, Compose and React and use isolated fixtures for review and signing tests.

## 2026-12-14T22:12:52+05:30 · Codex · ADR-003 · Accepted · A guide digest alone cannot capture a timing change. Bind serialized draft, language and schedule to the guide and hash review version, case, prompts and media. Legacy seals fail closed. A fresh listening review costs staff time. This detects drift, not a malicious database administrator. Previous signed files remain valid.

## 2026-12-14T23:42:02+05:30 · Codex · Professional review

Retain signed manifest v1 reading. New issues bind an authorization digest to separate reviewer and issuer snapshots. The demo registry cannot establish legal qualifications. Limit exports to latest signed withdrawal or current frozen active release. Never silently replace existing phone trust.

## 2026-12-14T23:49:58+05:30 · Codex · Identity and merge scope

HMAC wraps prior scrypt digests without collecting plaintext. Separate key is user-protected on Windows and portable only inside authenticated backup. On-disk labels and historical backups still require protection. Preserve original handoffs. Refuse merges with signed history or dependent devices.

## 2026-12-14T23:56:31+05:30 · Codex · Fictional catalogue only

A typed training code identifies a known fixture. The observed product and source binding are part of the reviewer snapshot and signed digest. Changed observations invalidate release. Neither Gemini blur detection nor a training code verifies a real pack.

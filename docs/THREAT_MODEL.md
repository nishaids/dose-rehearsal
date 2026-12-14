# Threat model

Assets include source instructions, patient aliases, audio, account secrets, issuer keys, device keys and immutable revision history. The supported deployment has one trusted Windows user and a loopback service. Trust boundaries cross the browser, SQLite and media directory, optional remote provider, exported file, Android file picker and returning phone. See [OWASP threat modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html).

|Threat|Observed countermeasure|Remaining exposure|
|---|---|---|
|Stolen staff cookie or wrong clinic|Session deletion, access limits, role and clinic check under write lock|No enterprise SSO or MFA. Local HTTP, shared OS profile and compromised endpoint remain risks.|
|Database disclosure|Per-patient scrypt and keyed identifier hashes at v6|Labels, documents, media and audit content readable. Copies from older installations need separate custody.|
|Substituted issuer or changed review|Encrypted issuer at v7, public-key binding, archived signature validation at migration and recomputed seal|Local account can decrypt and sign. No hardware signing service or distributed revocation.|
|Forged or repeated result|Enrolled fingerprint, verified envelope and idempotent event processing|Device possession does not identify the person. Legacy unverified summaries remain possible.|
|Malicious input or false provider confidence|Strict request schema, limited vocabulary, original-source checks, no model approval right|No general document security boundary. Keep real uploads disabled.|
|Unauthorized export use|Signed revision and manifest media digests|Signature gives integrity only. Copied files are readable. Protect transport and recipients separately.|

Next independent review should cover dependency integrity, local permissions, injection defenses, rate limits, key recovery and export confidentiality. Follow the [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html). No penetration-test attestation.

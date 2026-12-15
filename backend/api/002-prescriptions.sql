CREATE TABLE IF NOT EXISTS rx_prescriptions (
    id TEXT PRIMARY KEY, patient TEXT NOT NULL, clinic TEXT NOT NULL,
    source_type TEXT NOT NULL, source BLOB, created REAL NOT NULL,
    extraction TEXT, engine TEXT, provider_message TEXT, revision INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS rx_plans (
    id TEXT PRIMARY KEY, patient TEXT NOT NULL, prescription TEXT NOT NULL REFERENCES rx_prescriptions(id),
    version INTEGER NOT NULL, zone TEXT NOT NULL, medications TEXT NOT NULL,
    starts REAL NOT NULL, ends REAL, UNIQUE(patient, version)
);
CREATE UNIQUE INDEX IF NOT EXISTS rx_active_plan ON rx_plans(patient) WHERE ends IS NULL;
CREATE TABLE IF NOT EXISTS rx_occurrences (
    id TEXT PRIMARY KEY, plan TEXT NOT NULL REFERENCES rx_plans(id), medication TEXT NOT NULL,
    day TEXT NOT NULL, slot TEXT NOT NULL, due REAL NOT NULL, closes REAL NOT NULL,
    UNIQUE(plan, medication, day, slot)
);
CREATE INDEX IF NOT EXISTS rx_due ON rx_occurrences(plan, due);
CREATE TABLE IF NOT EXISTS rx_scans (
    id TEXT PRIMARY KEY, occurrence TEXT NOT NULL REFERENCES rx_occurrences(id),
    digest TEXT NOT NULL, reading TEXT NOT NULL, result TEXT NOT NULL, engine TEXT NOT NULL,
    created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS rx_intake (
    occurrence TEXT PRIMARY KEY REFERENCES rx_occurrences(id), scan TEXT REFERENCES rx_scans(id),
    planned REAL NOT NULL, actual REAL, status TEXT NOT NULL, confirmed REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS rx_audit (
    id INTEGER PRIMARY KEY, patient TEXT NOT NULL, actor TEXT NOT NULL, entity TEXT NOT NULL,
    event TEXT NOT NULL, data TEXT NOT NULL, created REAL NOT NULL
);
CREATE TRIGGER IF NOT EXISTS rx_audit_no_edit BEFORE UPDATE ON rx_audit
BEGIN SELECT RAISE(ABORT, 'Audit events are immutable'); END;
CREATE TRIGGER IF NOT EXISTS rx_audit_no_delete BEFORE DELETE ON rx_audit
BEGIN SELECT RAISE(ABORT, 'Audit events are immutable'); END;
CREATE TABLE IF NOT EXISTS rx_grants (
    patient TEXT PRIMARY KEY, digest TEXT UNIQUE NOT NULL, expires REAL NOT NULL, caregiver TEXT
);
CREATE TABLE IF NOT EXISTS rx_reminder_preferences (
    patient TEXT PRIMARY KEY, enabled INTEGER NOT NULL, lead INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS rx_reminder_claims (
    occurrence TEXT NOT NULL REFERENCES rx_occurrences(id), phase TEXT NOT NULL,
    PRIMARY KEY (occurrence, phase)
);
CREATE TABLE IF NOT EXISTS rx_provider_usage (
    patient TEXT NOT NULL, day TEXT NOT NULL, requests INTEGER NOT NULL DEFAULT 0,
    errors INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(patient, day)
);
CREATE TABLE IF NOT EXISTS rx_accounts (
    id TEXT PRIMARY KEY, login TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, password_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rx_sessions (
    digest TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES rx_accounts(id), expires REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS rx_request_limits (
    subject TEXT NOT NULL, bucket INTEGER NOT NULL, requests INTEGER NOT NULL,
    PRIMARY KEY(subject, bucket)
);
CREATE TABLE IF NOT EXISTS rx_push_config (
    id INTEGER PRIMARY KEY CHECK(id=1), private_key BLOB NOT NULL
);
CREATE TABLE IF NOT EXISTS rx_push_subscriptions (
    patient TEXT PRIMARY KEY, endpoint TEXT NOT NULL UNIQUE, public_key TEXT NOT NULL, auth_secret TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rx_push_delivery (
    patient TEXT NOT NULL, due REAL NOT NULL, phase TEXT NOT NULL, state TEXT NOT NULL,
    updated REAL NOT NULL, attempts INTEGER NOT NULL,
    PRIMARY KEY(patient, due, phase)
);

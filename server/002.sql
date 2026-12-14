BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS devices(
  fingerprint TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES cases(id),
  enrolled_by TEXT NOT NULL REFERENCES users(name), enrolled_at REAL NOT NULL, revoked_at REAL
);
CREATE UNIQUE INDEX IF NOT EXISTS active_device ON devices(case_id) WHERE revoked_at IS NULL;
CREATE TABLE IF NOT EXISTS device_returns(
  event_id TEXT PRIMARY KEY, case_id TEXT NOT NULL, rev INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('practice','receipt')),
  fingerprint TEXT NOT NULL REFERENCES devices(fingerprint), envelope TEXT NOT NULL,
  received_at REAL NOT NULL, FOREIGN KEY(case_id,rev) REFERENCES revisions(case_id,rev)
);
CREATE TABLE IF NOT EXISTS access_limits(
  principal TEXT PRIMARY KEY, failures INTEGER NOT NULL, expires REAL NOT NULL
);
PRAGMA user_version=3;
COMMIT;

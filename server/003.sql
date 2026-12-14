BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS patients(
  id TEXT PRIMARY KEY,
  clinic TEXT NOT NULL,
  label TEXT NOT NULL,
  second_kind TEXT NOT NULL,
  salt TEXT NOT NULL,
  name_hash TEXT NOT NULL,
  second_hash TEXT NOT NULL,
  created REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS patient_clinic ON patients(clinic);
ALTER TABLE cases ADD COLUMN patient_id TEXT REFERENCES patients(id);
ALTER TABLE devices ADD COLUMN patient_id TEXT REFERENCES patients(id);
CREATE TABLE IF NOT EXISTS handoffs(
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES cases(id),
  patient_id TEXT NOT NULL REFERENCES patients(id),
  clinic TEXT NOT NULL,
  rev INTEGER NOT NULL,
  manifest TEXT NOT NULL,
  snapshot TEXT NOT NULL,
  actor TEXT NOT NULL,
  at REAL NOT NULL,
  UNIQUE(case_id, rev)
);
PRAGMA user_version=4;
COMMIT;

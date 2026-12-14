BEGIN IMMEDIATE;
CREATE TABLE professionals(
  account TEXT PRIMARY KEY REFERENCES users(name),
  subject TEXT NOT NULL UNIQUE,
  clinic TEXT NOT NULL,
  scope TEXT NOT NULL CHECK(scope IN ('review','issue','both')),
  state TEXT NOT NULL CHECK(state IN ('pending','simulation','suspended','revoked')),
  verified_by TEXT REFERENCES users(name),
  valid_until INTEGER NOT NULL,
  generation INTEGER NOT NULL CHECK(generation>0),
  CHECK(verified_by IS NULL OR verified_by<>account)
);
CREATE INDEX professional_clinic ON professionals(clinic);
PRAGMA user_version=5;
COMMIT;

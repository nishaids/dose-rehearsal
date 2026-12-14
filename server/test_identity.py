"""Migration, credential binding and transaction-race regressions."""
import hashlib
import json
import secrets
import pytest
from fastapi import HTTPException
from . import store as s, patients, identity
from .app import authorized_write
from .test_acceptance import env
from .test_safety import prepared
from scripts.backup import backup, restore


def test_migrate_key_wrap_and_restore(env, tmp_path, monkeypatch):
    with s.db(True) as db:
        r = patients.for_case(db, s.CASE)
        old = [hashlib.scrypt(patients.norm(v).encode(), salt=bytes.fromhex(r["salt"]),
                              n=16384, r=8, p=1).hex() for v in patients.DEMO[:2]]
        db.execute("UPDATE patients SET name_hash=?,second_hash=?", old)
        db.execute("DROP TABLE identity_binding")
        db.execute("PRAGMA user_version=5")
    (s.HOME / "identity.key").unlink()
    s.setup()
    s.setup()
    with s.db() as db:
        row = patients.for_case(db, s.CASE)
        assert row["name_hash"] not in old and row["second_hash"] not in old
        assert row["id"] == r["id"] and patients.matches(row, *patients.DEMO[:2])
        assert not patients.matches(row, *reversed(patients.DEMO[:2]))
    archive = tmp_path / "test.backup"
    password = secrets.token_urlsafe()
    backup(s.HOME, archive, password)
    assert identity.load(s.HOME) not in archive.read_bytes()
    dest = tmp_path / "restore"
    restore(archive, dest, password)
    monkeypatch.setattr(s, "HOME", dest)
    s.setup()
    with s.db() as db:
        assert patients.matches(patients.for_case(db, s.CASE), *patients.DEMO[:2])
        assert not db.execute("select 1 from sessions").fetchone()


def test_missing_and_swapped_keys(env):
    path = s.HOME / "identity.key"
    path.unlink()
    with pytest.raises(RuntimeError):
        s.setup()
    assert not path.exists()
    identity.save(s.HOME, secrets.token_bytes(32))
    with pytest.raises(RuntimeError):
        s.setup()


def test_cross_clinic_and_unassigned(env):
    with s.db(True) as db:
        other = patients.identify(db, "annex", *patients.DEMO[:2])
        with pytest.raises(ValueError):
            patients.bind(db, s.CASE, other["id"], "annex")
        db.execute("update cases set patient_id=NULL where id=?", (s.CASE,))
    s.setup()
    with s.db() as db:
        assert patients.for_case(db, s.CASE) is None


def test_revoked_inflight_session(env):
    c, _ = env
    actor = dict(name="pharmacist", role="staff", clinic="counter",
                 token=s.sha(c.cookies["dose"].encode()))
    with authorized_write(actor) as db:
        db.execute("DELETE FROM sessions")
    with pytest.raises(HTTPException) as exc:
        with authorized_write(actor):
            pytest.fail("revoked actor authorized")
    assert exc.value.status_code == 401


def test_no_suspended_login(env):
    c, _ = env
    with s.db(True) as db:
        db.execute("UPDATE professionals SET state='suspended' WHERE account='pharmacist'")
    pw = json.loads((s.HOME / "demo-logins.json").read_bytes())["pharmacist"]
    assert c.post("/api/login", json=dict(name="pharmacist", password=pw)).status_code == 403


@pytest.mark.parametrize("tamper", ["{}", "bad json", '{"by":"pharmacist","seal":"stale"}'])
def test_invalid_seal_not_shown_as_approved(env, tmp_path, tamper):
    c, url, _ = prepared(env, tmp_path)
    assert c.get(url).json()["reviewed"]
    with s.db(True) as db:
        db.execute("UPDATE cases SET review=? WHERE id=?", (tamper, s.CASE))
    view = c.get(url).json()
    assert not view["reviewed"] and view["reviewer"] is None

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
    from cryptography.hazmat.primitives import serialization
    original = s.public()
    (s.HOME/"issuer.pem").write_bytes(s.key().private_bytes(
        serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
    with s.db(True) as db:
        db.execute("DROP TABLE issuer_binding")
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
    assert s.public() == original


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


def test_no_implicit_rekey(env):
    path = s.HOME / "issuer.pem"
    assert path.read_bytes().startswith(b"-----BEGIN ENCRYPTED PRIVATE KEY")
    path.unlink()
    with pytest.raises(RuntimeError):
        s.setup()
    assert not path.exists()


def test_wrong_protected_issuer(env):
    from cryptography.hazmat.primitives.asymmetric import ec
    s.issuer.protect(s.HOME, ec.generate_private_key(ec.SECP256R1()))
    with pytest.raises(RuntimeError):
        s.key()
    with pytest.raises(RuntimeError):
        s.setup()


def test_restore_reviewed_audio_without_automatic_requeue(env,tmp_path):
    from cryptography.exceptions import InvalidTag
    voice = s.HOME / "voice-review"
    voice.mkdir()
    (voice/"sample.mp3").write_bytes(b"fixture")
    (s.HOME/"public-audio.json").write_text("{}")
    with s.db(True) as db:
        db.execute("INSERT INTO jobs VALUES('t','counter','gemini','{}','queued','{}',1)")
    dest = tmp_path/"copy"
    path = tmp_path/"archive.enc"
    pwd = secrets.token_urlsafe()
    backup(s.HOME,path,pwd)
    with pytest.raises(InvalidTag):
        restore(path,dest,"invalid")
    assert not dest.exists()
    restore(path,dest,pwd)
    assert (dest/"voice-review/sample.mp3").read_bytes() == b"fixture"
    assert (dest/"public-audio.json").exists()
    import sqlite3
    with sqlite3.connect(dest/"clinic.db") as db:
        assert db.execute("SELECT status FROM jobs").fetchone()[0]=="interrupted"
    db.close()


def test_bad_historical_signature_blocks_upgrade(env):
    with s.db(True) as db:
        db.execute("DROP TABLE issuer_binding")
        db.execute("PRAGMA user_version=6")
        db.execute("INSERT INTO revisions VALUES(?,1,?,?,?, 'pharmacist',1)",(s.CASE,b"{}",b"invalid","{}"))
    with pytest.raises(RuntimeError,match="archived"):
        s.setup()
    with s.db() as db:
        assert db.execute("PRAGMA user_version").fetchone()[0]==6

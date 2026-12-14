"""Protect low-entropy identifiers from a database-only disclosure."""

import ctypes
import hmac
import os
import secrets


class Blob(ctypes.Structure):
    _fields_ = [("size", ctypes.c_uint32), ("ptr", ctypes.c_void_p)]


def dpapi(data, protect):
    buf = ctypes.create_string_buffer(data)
    source = Blob(len(data), ctypes.addressof(buf))
    target = Blob()
    api = ctypes.windll.crypt32
    call = api.CryptProtectData if protect else api.CryptUnprotectData
    # Current Windows user, no UI and no machine-wide scope.
    if not call(ctypes.byref(source), None, None, None, None, 1, ctypes.byref(target)):
        raise RuntimeError("Identity key unavailable for this Windows account")
    try:
        return ctypes.string_at(target.ptr, target.size)
    finally:
        ctypes.windll.kernel32.LocalFree(ctypes.c_void_p(target.ptr))


def save(home, key):
    if len(key) != 32:
        raise RuntimeError("Invalid identity key")
    data = dpapi(key, True) if os.name == "nt" else key
    path = home / "identity.key"
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL |
                           getattr(os, "O_BINARY", 0), 0o600), "wb") as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())


def load(home):
    try:
        data = (home / "identity.key").read_bytes()
    except OSError as exc:
        raise RuntimeError("Restore the encrypted identity backup") from exc
    key = dpapi(data, False) if os.name == "nt" else data
    if len(key) != 32:
        raise RuntimeError("Invalid identity key")
    return key


def keyed(key, digest, field):
    raw = bytes.fromhex(digest)
    if len(raw) != 64:
        raise RuntimeError("Invalid legacy identifier digest")
    return hmac.digest(key, b"dose.identity.v1/" + field + raw, "sha256").hex()


def migrate(c, home):
    version = c.execute("pragma user_version").fetchone()[0]
    if version == 5 and not (home / "identity.key").exists():
        save(home, secrets.token_bytes(32))
    key = load(home)
    check = hmac.digest(key, b"dose.identity.check", "sha256")
    if version == 5:
        c.execute("CREATE TABLE identity_binding (check_value BLOB NOT NULL)")
        c.execute("INSERT INTO identity_binding VALUES (?)", (check,))
        for row in c.execute("SELECT id,name_hash,second_hash FROM patients").fetchall():
            c.execute("UPDATE patients SET name_hash=?,second_hash=? WHERE id=?",
                      (keyed(key, row[1], b"name"), keyed(key, row[2], b"second"), row[0]))
        c.execute("PRAGMA user_version=6")
    else:
        row = c.execute("SELECT check_value FROM identity_binding").fetchone()
        if not row or not hmac.compare_digest(row[0], check):
            raise RuntimeError("Identity key does not match the clinic")


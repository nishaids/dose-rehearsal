"""Encrypted clinic backup, exclusive maintenance window. Restore only to an empty directory."""

import argparse, getpass, io, json, os, tempfile, zipfile, sqlite3
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from server import store as s
import hashlib


def derive(password, salt):
    return hashlib.scrypt(
        password.encode(),
        salt=salt,
        n=32768,
        r=8,
        p=1,
        dklen=32,
        maxmem=64 * 1024 * 1024,
    )


def backup(src, out, password):
    if out.exists():
        raise ValueError("Choose a new backup filename")
    salt = os.urandom(16)
    nonce = os.urandom(12)
    buf = io.BytesIO()
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "clinic.db"
        with sqlite3.connect(src / "clinic.db") as a, sqlite3.connect(copy) as b:
            a.backup(b)
        a.close()
        b.close()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            z.write(copy, "clinic.db")
            for p in src.rglob("*"):
                if (
                    p.is_file()
                    and p.parent == src
                    and (
                        p.name in ("issuer.pem", "device-pin.txt", "demo-logins.json","roster-logins.json")
                        or p.name.startswith(("training-", "adaption-"))
                    )
                    or p.is_file()
                    and p.parent == src / "media"
                ):
                    z.write(p, p.relative_to(src))
    out.write_bytes(
        b"DOSE1"
        + salt
        + nonce
        + AESGCM(derive(password, salt)).encrypt(nonce, buf.getvalue(), b"DOSE1")
    )


def restore(src, dest, password):
    if dest.exists():
        raise ValueError("Choose a new restore directory")
    b = src.read_bytes()
    if b[:5] != b"DOSE1":
        raise ValueError("Unknown backup")
    data = AESGCM(derive(password, b[5:21])).decrypt(b[21:33], b[33:], b"DOSE1")
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        work = Path(tmp) / "restore"
        work.mkdir()
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            for n in z.namelist():
                path = (work / n).resolve()
                if not path.is_relative_to(work):
                    raise ValueError("Invalid backup entry")
                path.parent.mkdir(exist_ok=True)
                path.write_bytes(z.read(n))
        with sqlite3.connect(work / "clinic.db") as c:
            assert c.execute("pragma integrity_check").fetchone()[0] == "ok"
            c.execute("delete from sessions")
        c.close()
        os.replace(work, dest)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("action", choices=["save", "restore"])
    p.add_argument("archive", type=Path)
    p.add_argument("--destination", type=Path)
    a = p.parse_args()
    pwd = getpass.getpass("Backup passphrase: ")
    if len(pwd) < 12:
        raise SystemExit("Use at least twelve characters")
    if a.action == "save":
        backup(s.HOME, a.archive, pwd)
    else:
        restore(a.archive, a.destination, pwd)

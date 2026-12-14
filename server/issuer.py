"""Protect the demonstration issuer at rest. No implicit replacement or rotation."""
import hmac
import os
import secrets
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from . import identity


def password(home):
    return hmac.digest(identity.load(home), b"dose.issuer.private.v1", "sha256").hex().encode()


def public(key):
    return key.public_key().public_bytes(
        serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)


def load(home, *, legacy=False):
    try:
        data = (home / "issuer.pem").read_bytes()
        encrypted = data.startswith(b"-----BEGIN ENCRYPTED PRIVATE KEY-----")
        if not encrypted and not legacy:
            raise RuntimeError("Unprotected issuer refused")
        signer = serialization.load_pem_private_key(data, password(home) if encrypted else None)
        if not isinstance(signer, ec.EllipticCurvePrivateKey) or not isinstance(signer.curve, ec.SECP256R1):
            raise RuntimeError("Unsupported signing key")
        return signer
    except (OSError, ValueError, TypeError) as exc:
        raise RuntimeError("Restore the original clinic signing key") from exc


def protect(home, key):
    path = home / "issuer.pem"
    tmp = home / (secrets.token_hex(16)+".pem")
    sealed = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                               serialization.BestAvailableEncryption(password(home)))
    recovered = serialization.load_pem_private_key(sealed, password(home))
    if public(key) != public(recovered):
        raise RuntimeError("Signing key verification failed")
    with tmp.open("xb") as f:
        f.write(sealed)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)


def verify(c, home):
    stored = c.execute("SELECT public FROM issuer_binding WHERE id=1").fetchone()
    key = load(home)
    if not stored or public(key) != stored[0]:
        raise RuntimeError("Issuer and clinic do not match")
    return key


def migrate(c, home, fresh, initial):
    if c.execute("PRAGMA user_version").fetchone()[0] == 7:
        verify(c, home)
        return
    path = home / "issuer.pem"
    if path.exists():
        key = load(home, legacy=True)
    elif fresh:
        key = initial or ec.generate_private_key(ec.SECP256R1())
    else:
        raise RuntimeError("Existing clinic requires the original issuer")
    # Check historical signatures before trusting or wrapping a legacy key.
    from cryptography.hazmat.primitives import hashes
    from cryptography.exceptions import InvalidSignature
    for raw, sig in c.execute("SELECT manifest,signature FROM revisions"):
        try:
            key.public_key().verify(sig,raw,ec.ECDSA(hashes.SHA256()))
        except InvalidSignature as exc:
            raise RuntimeError("Issuer cannot verify archived revision") from exc
    if not path.exists() or not path.read_bytes().startswith(b"-----BEGIN ENCRYPTED PRIVATE KEY-----"):
        protect(home,key)
    c.execute("CREATE TABLE issuer_binding (id INTEGER PRIMARY KEY CHECK(id=1),public BLOB NOT NULL)")
    c.execute("INSERT INTO issuer_binding VALUES(1,?)",(public(key),))
    verify(c,home)
    c.execute("PRAGMA user_version=7")

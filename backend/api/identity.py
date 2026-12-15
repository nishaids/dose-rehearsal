"""MongoDB-backed identities and opaque server-side sessions."""
import hashlib
import hmac
import os
import secrets
import time
import uuid
from datetime import datetime, timezone

from fastapi import HTTPException
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from pymongo import MongoClient, ReturnDocument

_client = None
_indexed = False


def db():
    global _client, _indexed
    if _client is None:
        _client = MongoClient(os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017"),
                              serverSelectionTimeoutMS=2500)
    database = _client[os.getenv("MONGODB_DATABASE", "dose_rehearsal")]
    if not _indexed:
        database.admins.create_index("email", unique=True)
        database.mobile_users.create_index([("provider", 1), ("provider_subject", 1)], unique=True)
        database.sessions.create_index("token_hash", unique=True)
        database.auth_events.create_index("at")
        _indexed = True
    return database


def _password(value: str, salt: bytes) -> str:
    return hashlib.scrypt(value.encode(), salt=salt, n=16384, r=8, p=1).hex()


def ensure_admin():
    email = os.getenv("DOSE_ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("DOSE_ADMIN_PASSWORD", "")
    if not email or not password:
        return
    if len(password) < 12:
        raise HTTPException(503, "DOSE_ADMIN_PASSWORD must contain at least 12 characters")
    admins = db().admins
    if admins.find_one({"email": email}, {"_id": 1}):
        return
    salt = secrets.token_bytes(16)
    admins.insert_one({"email": email, "salt": salt.hex(), "password_hash": _password(password, salt),
                       "role": "admin", "clinic": os.getenv("DOSE_ADMIN_CLINIC", "counter"),
                       "created_at": datetime.now(timezone.utc), "enabled": True})


def admin_login(email: str, password: str):
    if not os.getenv("DOSE_ADMIN_EMAIL") or not os.getenv("DOSE_ADMIN_PASSWORD"):
        raise HTTPException(503, "Set DOSE_ADMIN_EMAIL and DOSE_ADMIN_PASSWORD in .env")
    ensure_admin()
    user = db().admins.find_one({"email": email.strip().lower(), "enabled": True})
    if not user or not hmac.compare_digest(user["password_hash"], _password(password, bytes.fromhex(user["salt"]))):
        raise HTTPException(401, "Invalid administrator email or password")
    now = datetime.now(timezone.utc)
    db().admins.update_one({"_id": user["_id"]}, {"$set": {"last_login_at": now}})
    user["last_login_at"] = now
    return user


def create_session(user_id, kind: str, hours=8):
    token = secrets.token_urlsafe(40)
    db().sessions.insert_one({"token_hash": hashlib.sha256(token.encode()).hexdigest(),
        "user_id": user_id, "kind": kind, "created_at": datetime.now(timezone.utc),
        "expires_at": time.time() + hours * 3600})
    db().auth_events.insert_one({"event_id": str(uuid.uuid4()), "user_id": user_id,
        "event": f"{kind}_login", "at": datetime.now(timezone.utc)})
    return token


def session(token: str, kind: str):
    if not token:
        raise HTTPException(401, "Sign in required")
    row = db().sessions.find_one_and_update(
        {"token_hash": hashlib.sha256(token.encode()).hexdigest(), "kind": kind, "expires_at": {"$gt": time.time()}},
        {"$set": {"last_seen_at": datetime.now(timezone.utc)}}, return_document=ReturnDocument.AFTER)
    if not row:
        raise HTTPException(401, "Session expired; sign in again")
    users = db().admins if kind == "admin" else db().mobile_users
    user = users.find_one({"_id": row["user_id"], "enabled": True})
    if not user:
        raise HTTPException(401, "Account unavailable")
    return user


def revoke(token: str):
    if token:
        row = db().sessions.find_one_and_delete({"token_hash": hashlib.sha256(token.encode()).hexdigest()})
        if row:
            db().auth_events.insert_one({"event_id": str(uuid.uuid4()), "user_id": row["user_id"],
                "event": f"{row['kind']}_logout", "at": datetime.now(timezone.utc)})


def google_login(raw_token: str):
    audience = os.getenv("GOOGLE_OAUTH_WEB_CLIENT_ID", "").strip()
    if not audience:
        raise HTTPException(503, "Google sign-in is not configured on the server")
    try:
        claims = id_token.verify_oauth2_token(raw_token, google_requests.Request(), audience=audience)
    except Exception as exc:
        raise HTTPException(401, "Google sign-in token is invalid or expired") from exc
    email = str(claims.get("email", "")).strip().lower()
    subject = claims.get("sub")
    if not subject or not email or claims.get("email_verified") is not True:
        raise HTTPException(401, "A verified Google email is required")
    now = datetime.now(timezone.utc)
    users = db().mobile_users
    user = users.find_one_and_update(
        {"provider": "google", "provider_subject": subject},
        {"$set": {"email": email, "name": claims.get("name", ""), "picture": claims.get("picture"),
                  "email_verified": True, "last_login_at": now},
         "$setOnInsert": {"role": "user", "created_at": now, "enabled": True}},
        upsert=True, return_document=ReturnDocument.AFTER)
    token = create_session(user["_id"], "mobile", hours=24 * 30)
    return user, token

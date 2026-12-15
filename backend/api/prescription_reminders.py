"""Deliver generic Web Push notifications from the same approved occurrence records."""
import base64
import logging
import os
import time
from contextlib import asynccontextmanager
from datetime import timedelta
from threading import Event, Thread
from urllib.parse import urlsplit

import http_ece
import httpx
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from pydantic import Field, model_validator
from py_vapid import Vapid

from . import prescription_store as db, store
from .domain import Strict

LOG = logging.getLogger(__name__)
PUSH_HOSTS = frozenset({"fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com"})


def decode_key(value):
    return base64.b64decode(value + "=" * (-len(value) % 4), altchars=b"-_", validate=True)


class Subscription(Strict):
    endpoint: str = Field(max_length=2048)
    public_key: str = Field(max_length=100)
    auth_secret: str = Field(max_length=30)

    @model_validator(mode="after")
    def browser_subscription(self):
        url = urlsplit(self.endpoint)
        if (url.scheme != "https" or url.hostname not in PUSH_HOSTS or url.port not in (443, None)
                or url.username or url.password or url.fragment or not url.path or "\\" in self.endpoint):
            raise ValueError("Unsupported Web Push service")
        public = decode_key(self.public_key)
        if len(public) != 65 or public[0] != 4 or len(decode_key(self.auth_secret)) != 16:
            raise ValueError("Invalid browser subscription keys")
        ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), public)
        return self


def subject():
    value = os.getenv("DOSE_WEB_PUSH_SUBJECT", "")
    return value if value.startswith("mailto:") else None


def vapid(c):
    row = c.execute("SELECT private_key FROM rx_push_config WHERE id=1").fetchone()
    if row is None:
        private_key = ec.generate_private_key(ec.SECP256R1())
        encoded = private_key.private_bytes(
            serialization.Encoding.DER, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
        )
        c.execute("INSERT INTO rx_push_config VALUES(1,?)", (encoded,))
    else:
        private_key = serialization.load_der_private_key(row["private_key"], password=None)
    return Vapid(private_key=private_key)


def public_key(c):
    return base64.urlsafe_b64encode(vapid(c).public_key.public_bytes(
        serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint
    )).decode().rstrip("=")


def candidates(c, owner, lead, now):
    day = db.zone_today(c, owner, now)
    for dose in db.list_doses(c, owner, day - timedelta(days=1), day + timedelta(days=1), now):
        if dose["status"] not in {"pending", "matched", "needs_review", "mismatch"}:
            continue
        due = dose["due"]
        phase = (
            "before" if due - lead * 60 <= now <= due else
            "followup" if due + 1800 <= now < dose["closes"] else None
        )
        if phase:
            yield dose, phase


def pending(c, now):
    subs = c.execute(
        """SELECT s.*,p.lead FROM rx_push_subscriptions s JOIN rx_reminder_preferences p
        ON p.patient=s.patient WHERE p.enabled=1"""
    ).fetchall()
    for sub in subs:
        owner = sub["patient"]
        for dose, phase in candidates(c, owner, sub["lead"], now):
            due = dose["due"]
            # If the in-page fallback already issued this reminder, avoid another notification.
            if c.execute(
                """SELECT 1 FROM rx_reminder_claims r JOIN rx_occurrences o ON r.occurrence=o.id
                JOIN rx_plans p ON p.id=o.plan WHERE p.patient=? AND o.due=? AND r.phase=?""",
                (owner, due, phase),
            ).fetchone():
                continue
            changed = c.execute(
                """INSERT INTO rx_push_delivery VALUES(?,?,?,'sending',?,1)
                ON CONFLICT(patient,due,phase) DO UPDATE SET state='sending', updated=excluded.updated,
                attempts=attempts+1 WHERE state!='sent' AND attempts<3 AND updated < excluded.updated-60""",
                (owner, due, phase, now),
            ).rowcount
            if changed:
                yield sub, due, phase


def send(client, sub, due, phase, signer, contact):
    endpoint = Subscription.model_validate({key: sub[key] for key in Subscription.model_fields})
    url = urlsplit(endpoint.endpoint)
    headers = signer.sign({"aud": "https://" + url.netloc, "sub": contact})
    headers.update({"Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", "TTL": "300"})
    tag = store.sha(f"{due}:{phase}".encode())[:20]
    ciphertext = http_ece.encrypt(
        db.dump({"tag": tag}).encode(), private_key=ec.generate_private_key(ec.SECP256R1()),
        dh=decode_key(endpoint.public_key), auth_secret=decode_key(endpoint.auth_secret),
    )
    return client.post(endpoint.endpoint, headers=headers, content=ciphertext, follow_redirects=False).status_code


def tick(client, now, contact=None):
    with store.db(True) as c:
        db.purge_sources(c, now)
        if not contact:
            return
        outgoing = list(pending(c, now))
        signer = vapid(c) if outgoing else None
    for sub, due, phase in outgoing:
        try:
            status = send(client, sub, due, phase, signer, contact)
        except (httpx.HTTPError, ValueError):
            status = 0
        with store.db(True) as c:
            c.execute(
                "UPDATE rx_push_delivery SET state=?,updated=? WHERE patient=? AND due=? AND phase=?",
                ("sent" if 200 <= status < 300 else "failed", now, sub["patient"], due, phase),
            )
            if status in (404, 410):
                c.execute("DELETE FROM rx_push_subscriptions WHERE patient=? AND endpoint=?", (sub["patient"], sub["endpoint"]))


def startup(app):
    prior_lifespan = app.router.lifespan_context

    @asynccontextmanager
    async def lifespan(application):
        stop = Event()

        def cycle():
            with httpx.Client(timeout=5.0) as client:
                while not stop.is_set():
                    try:
                        tick(client, time.time(), subject())
                    except Exception as exc:
                        LOG.warning("Reminder maintenance failed (%s)", type(exc).__name__)
                    stop.wait(30)

        async with prior_lifespan(application):
            worker = Thread(target=cycle, daemon=True)
            worker.start()
            try:
                yield
            finally:
                stop.set()
                worker.join(timeout=6)

    app.router.lifespan_context = lifespan

import json
import time

import pytest
from fastapi.testclient import TestClient
from . import store as s
from .app import app
from .test_acceptance import env
from .test_safety import prepared
from scripts.walking import login_as, release_fixture


def session(name):
    return login_as(TestClient(app, headers={"x-dose-action": "local"}), name)


def decision(**changes):
    return {
        **dict(
            generation=1,
            action="suspend",
            scope="review",
            days=5,
            reason="Synthetic credential governance test.",
        ),
        **changes,
    }


def test_attestation_duties(env, tmp_path):
    c, u, r = prepared(env, tmp_path)
    v = {"version": r["version"]}
    assert c.post(u + "/approve", json=v).status_code == 422
    assert (
        c.post(
            "/api/roster/pharmacist", json=decision(action="verify_simulation")
        ).status_code
        == 403
    )
    verifier = session("registrar")
    assert verifier.get(u).status_code == 403
    assert verifier.post("/api/roster/registrar", json=decision()).status_code == 403
    assert verifier.post("/api/roster/second", json=decision()).status_code == 404
    assert (
        verifier.post(
            "/api/roster/checker", json=decision(action="verified")
        ).status_code
        == 422
    )
    assert session("second").get("/api/roster").json() == []
    assert session("presenter").get("/api/roster").status_code == 403
    checker = session("checker")
    signed = checker.post(u + "/approve", json=v).raise_for_status().json()
    assert len(signed["authorizationSha256"]) == 64
    assert checker.get(u + "/bundle/2").status_code == 409
    release_fixture(checker, u)
    assert checker.get(u + "/bundle/2").status_code == 200
    with s.db() as db:
        approval = json.loads(
            db.execute(
                "select data from audit where event='approve' order by id desc limit 1"
            ).fetchone()[0]
        )
        assert (
            approval["issuerAuthorization"]["subject"]
            != approval["review"]["authorization"]["reviewer"]["subject"]
        )
        assert approval["issuerAuthorization"]["state"] == "simulation"


@pytest.mark.parametrize(
    "change",
    [
        "expiry",
        "role",
        "clinic",
        "membership",
        "revoked",
        "subject",
        "reviewseal",
        "identity",
    ],
)
def test_recheck_authority_when_issuing(env, tmp_path, change):
    c, u, r = prepared(env, tmp_path)
    issuer = session("checker")
    with s.db(True) as db:
        db.execute(
            {
                "expiry": "UPDATE professionals SET valid_until=0 WHERE account='pharmacist'",
                "role": "UPDATE professionals SET scope='review' WHERE account='checker'",
                "clinic": "UPDATE professionals SET clinic='annex' WHERE account='pharmacist'",
                "membership": "UPDATE users SET clinic='annex' WHERE name='registrar'",
                "revoked": "UPDATE professionals SET state='revoked' WHERE account='checker'",
                "subject": "UPDATE professionals SET generation=generation+1 WHERE account='pharmacist'",
                "reviewseal": "UPDATE cases SET review=json_set(review,'$.authorization.mode','live') WHERE review IS NOT NULL",
                "identity": "UPDATE cases SET patient_id=(SELECT patient_id FROM cases WHERE clinic='annex') WHERE clinic='counter'",
            }[change]
        )
    assert issuer.post(u + "/approve", json={"version": r["version"]}).status_code in (
        403,
        422,
    )
    with s.db() as db:
        assert db.execute("select count(*) from revisions").fetchone()[0] == 1


def test_credential_lifecycle(env, tmp_path):
    c, u, r = prepared(env, tmp_path)
    verifier = session("registrar")
    path = "/api/roster/pharmacist"
    assert verifier.post(path, json=decision()).json()["state"] == "suspended"
    assert c.get("/api/me").status_code == 401
    assert verifier.post(path, json=decision()).status_code == 409
    assert verifier.post(
        path, json=decision(action="verify_simulation", generation=2)
    ).json()["simulationOnly"]
    assert not session("checker").get(u).json()["reviewed"]
    assert (
        verifier.post(path, json=decision(action="revoke", generation=3)).json()[
            "state"
        ]
        == "revoked"
    )
    assert (
        verifier.post(
            path, json=decision(action="verify_simulation", generation=4)
        ).status_code
        == 409
    )
    assert (
        len(
            [
                e
                for e in session("checker").get("/api/security/events").json()
                if e["event"] == "roster decision"
            ]
        )
        == 3
    )

"""Exercise the pharmacist HTTP routes against isolated, disposable test data."""

import json, os, shutil, tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
from server import store as s


def login_as(client, name):
    if s.HOME.resolve() == (s.ROOT / ".private").resolve():
        raise RuntimeError("Fixture login is only for disposable clinics")
    path = (
        "roster-logins.json" if name in ("checker", "registrar") else "demo-logins.json"
    )
    password = json.loads((s.HOME / path).read_bytes())[name]
    client.post(
        "/api/login", json={"name": name, "password": password}
    ).raise_for_status()
    return client


def release_fixture(client, url):
    from server.patients import DEMO

    row = client.get(url).json()
    return client.post(
        url + "/release",
        json=dict(
            version=row["version"],
            patient=row["patient"]["id"],
            name=DEMO[0],
            second=DEMO[1],
            confirmed=True,
        ),
    ).raise_for_status()


def fixture_bundle(dest):
    if s.HOME.resolve() == (s.ROOT / ".private").resolve():
        raise RuntimeError("Use a disposable directory for engineering fixtures")
    os.environ["DOSE_ENGINEERING"] = "1"
    from fastapi.testclient import TestClient
    from server.app import app

    client = TestClient(app, headers={"x-dose-action": "local"})

    def ok(r):
        assert r.is_success, (r.status_code, r.text[:250])
        return r

    password = json.loads((s.HOME / "demo-logins.json").read_bytes())["pharmacist"]
    ok(client.post("/api/login", json={"name": "pharmacist", "password": password}))
    url = "/api/cases/" + s.CASE
    state = ok(client.get(url)).json()
    d = state["draft"]
    d.update(
        amount=1,
        clarification="Use new pack, one tablet, evening after food. Stop old pack.",
        clarified_by="Automated fictional prescriber fixture",
        clock="18:30",
    )
    ok(client.put(url, json={"version": state["version"], "draft": d}))
    ok(client.post(url + "/product", json={"version":state["version"]+1, "code":"SIM-B"}))
    state["version"] += 1
    ok(
        client.post(
            url + "/review",
            json=dict(
                version=state["version"] + 1,
                audio=d["audio"],
                fluent=True,
                heard=True,
                fields=True,
            ),
        )
    )
    login_as(client, "checker")
    p = ok(client.post(url + "/approve", json={"version": state["version"] + 2})).json()
    # The laboratory needs unreleased fixture bytes to exercise the patient gate.
    # Only the isolated synthetic harness may write directly from the fixture DB.
    from server.bundle import export

    with s.db() as db:
        row = db.execute(
            "SELECT * FROM revisions WHERE case_id=? AND rev=?", (s.CASE, p["revision"])
        ).fetchone()
        dest.write_bytes(export(row))
    return p


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp:
        source_home = s.HOME
        s.HOME = Path(temp)
        s.setup(initial_issuer=s.issuer.load(source_home, legacy=True))
        print("Isolated automated review fixture, no human attestation.")
        print(
            "Signed revision",
            fixture_bundle(root / "artifacts/engineering-fixture.dose")["revision"],
        )

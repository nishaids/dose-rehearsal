"""Exercise the pharmacist HTTP routes against isolated, disposable test data."""

import json, os, shutil, tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
from backend.api import store as s


def fixture_bundle(dest):
    if s.HOME.resolve() == (s.ROOT / ".private").resolve():
        raise RuntimeError("Use a disposable directory for engineering fixtures")
    os.environ["DOSE_ENGINEERING"] = "1"
    from fastapi.testclient import TestClient
    from backend.api.app import app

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
    p = ok(client.post(url + "/approve", json={"version": state["version"] + 2})).json()
    dest.write_bytes(ok(client.get(url + "/bundle/" + str(p["revision"]))).content)
    return p


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp:
        s.HOME = Path(temp)
        shutil.copy(root / ".private/issuer.pem", s.HOME / "issuer.pem")
        s.setup()
        print("Isolated automated review fixture, no human attestation.")
        print(
            "Signed revision",
            fixture_bundle(root / "artifacts/engineering-fixture.dose")["revision"],
        )

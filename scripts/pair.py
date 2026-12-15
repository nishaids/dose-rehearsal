"""Reproduce the staff Gemini pair via the actual queue on localhost."""

import json, time, sys, httpx
from backend.api import store as s, providers
from scripts.access import probe


def check(client, mode):
    if mode == "live":
        if not providers.ready("gemini") or not probe("gemini", client).get(
            "generation"
        ):
            raise SystemExit(
                "Gemini credential, model access and confirmed free project required"
            )
    credentials = json.loads((s.HOME / "demo-logins.json").read_bytes())
    client.post(
        "/api/login", json={"name": "pharmacist", "password": credentials["pharmacist"]}
    ).raise_for_status()
    info = client.get("/api/evidence").raise_for_status().json()
    if (mode == "live") != info["available"]["gemini"]:
        raise SystemExit("Backend mode mismatch. Restart with the correct entitlement.")
    url = "/api/cases/" + s.CASE
    pair = []
    for side in ("before", "after"):
        version = client.get(url).raise_for_status().json()["version"]
        job = (
            client.post(
                url + "/jobs",
                json={
                    "kind": "gemini",
                    "image": side,
                    "confirmedSynthetic": True,
                    "version": version,
                },
            )
            .raise_for_status()
            .json()
        )
        for _ in range(60):
            row = next(
                j
                for j in client.get("/api/evidence").raise_for_status().json()["jobs"]
                if j["id"] == job["id"]
            )
            if row["status"] not in ("queued", "running"):
                break
            time.sleep(1)
        result = row["result"]
        if "photo" not in result or result["photo"]["image"] != side:
            raise SystemExit("Missing pair response. Check staff evidence.")
        pair.append(dict(cached=job["cached"], created=row["created"], result=result))
    genuine = all(i["result"]["state"] == "live" for i in pair)
    flags = [i["result"]["photo"]["flag"] for i in pair]
    passed = genuine and flags == ["blur", "clear"]
    output = (
        s.ROOT
        / "artifacts"
        / (
            "gemini-pair.json"
            if genuine
            else "local-pair.json"
            if mode == "local"
            else "gemini-incomplete.json"
        )
    )
    output.write_bytes(
        s.canon(dict(realPair=genuine, detectedBlurThenClear=passed, records=pair))
    )
    print(output.name, flags, "Live match:", passed)
    if mode == "live" and not passed:
        raise SystemExit("Live pair not verified")


if __name__ == "__main__":
    try:
        with httpx.Client(
            base_url="http://127.0.0.1:8766",
            timeout=12,
            headers={"x-dose-action": "local"},
        ) as client:
            check(client, "local" if sys.argv[1:] == ["local"] else "live")
    except Exception as exc:
        raise SystemExit("Photo pair unavailable: " + type(exc).__name__)

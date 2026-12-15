"""Read-only access probes. Never persist headers, bodies, names, or exception messages."""

import json, os, re
import time
from datetime import datetime, timezone
import httpx
from dotenv import load_dotenv
from backend.api import providers as p, store as s, voice


def eleven(client):
    def get(url, **params):
        return (
            client.get(
                "https://api.elevenlabs.io/v1/" + url,
                headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"]},
                params=params,
            )
            .raise_for_status()
            .json()
        )

    sub = get("user/subscription")
    models = get("models")
    available = [
        m["model_id"]
        for m in models
        if m.get("can_do_text_to_speech")
        and any(l.get("language_id") == "ta" for l in m.get("languages", []))
    ]
    voices = get("voices", show_legacy="false")["voices"]
    stock = [
        (v["voice_id"], v["name"]) for v in voices if v.get("category") == "premade"
    ]
    return {
        "tier": sub["tier"],
        "remaining": sub["character_limit"] - sub["character_count"],
        "overage": sub.get("can_extend_character_limit"),
        "tamil": available,
        "stock": stock,
    }


def probe(kind, client):
    record = {
        "present": bool(os.getenv(kind.upper() + "_API_KEY")),
        "authentication": "unchecked",
    }
    if not record["present"]:
        return record
    try:
        if kind == "elevenlabs":
            result = eleven(client)
            record.update(result, stock=len(result["stock"]))
        if kind == "gemini":
            model = p.config(kind)["model"]
            if not re.fullmatch("[a-zA-Z0-9._-]+", model):
                raise ValueError()
            response = (
                client.get(
                    "https://generativelanguage.googleapis.com/v1beta/models/" + model,
                    headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
                )
                .raise_for_status()
                .json()
            )
            record.update(
                model=model,
                generation="generateContent" in response["supportedGenerationMethods"],
            )
        if kind == "adaption":
            from adaption import Adaption

            with Adaption(timeout=15, max_retries=0) as api:
                available = api.autoscientist.list_models()
                record.update(
                    catalogue=True,
                    existingRun=next(iter(api.autoscientist.list(limit=1)), None)
                    is not None,
                )
        record["authentication"] = "read succeeded"
    except Exception as e:
        code = getattr(getattr(e, "response", None), "status_code", None) or getattr(
            e, "status_code", None
        )
        record["authentication"] = (
            "HTTP " + str(code) if code else "unverified (" + type(e).__name__ + ")"
        )
        if kind == "elevenlabs" and code == 401:
            try:
                if (
                    e.response.json().get("detail", {}).get("status")
                    == "invalid_api_key"
                ):
                    record["authentication"] = "HTTP 401 invalid_api_key"
            except (ValueError, AttributeError):
                pass
    return record


def main():
    load_dotenv(s.ROOT / ".env", override=False)
    with httpx.Client(timeout=15) as client:
        report = {k: probe(k, client) for k in ("elevenlabs", "gemini", "adaption")}
        try:
            logins = json.loads((s.HOME / "demo-logins.json").read_bytes())
            base = "http://127.0.0.1:8766"
            client.post(
                base + "/api/login",
                json={"name": "pharmacist", "password": logins["pharmacist"]},
                headers={"x-dose-action": "local"},
            ).raise_for_status()
            evidence = client.get(base + "/api/evidence").raise_for_status().json()
            for k, row in report.items():
                row.update(
                    backendPresent=evidence["credentials"][k],
                    backendReady=evidence["available"][k],
                )
        except Exception:
            report["backend"] = "Unavailable"
    report["checkedUTC"] = datetime.now(timezone.utc).isoformat()
    preview = s.ROOT / "artifacts/tamil-preview.json"
    if preview.exists() and not voice.engineering() and not report.get("backend"):
        samples = json.loads(preview.read_bytes())
        if all(
            voice.preview_file(k)
            and samples.get(k, {}).get("source") == "ElevenLabs MCP"
            and samples[k]["audio"] == s.sha(voice.preview_file(k).read_bytes())
            for k in ("A", "B")
        ):
            job = s.sha(
                s.canon(
                    [
                        "counter",
                        "elevenlabs",
                        "preview",
                        samples["A"]["audio"],
                        samples["B"]["audio"],
                    ]
                )
            )
            result = {
                "state": "Saved ElevenLabs MCP samples",
                "apiKeyRead": report["elevenlabs"]["authentication"],
                "model": samples["A"]["model"],
                "preview": "/tamil-preview",
                "attribution": "Audio by ElevenLabs",
                "samples": {
                    k: {
                        "voice": samples[k]["stock"],
                        "generation": samples[k]["generation"],
                        "seconds": samples[k]["browserPlaybackSeconds"],
                    }
                    for k in ("A", "B")
                },
            }
            report["elevenlabs"]["savedMcpPreviews"] = 2
            with s.db(True) as db:
                db.execute(
                    "insert into jobs values(?,?,?,?,?,?,?) on conflict(id) do update set result=excluded.result",
                    (
                        job,
                        "counter",
                        "elevenlabs",
                        "{}",
                        "finished",
                        json.dumps(result),
                        time.time(),
                    ),
                )
    (s.ROOT / "artifacts/provider-access.json").write_bytes(s.canon(report))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()

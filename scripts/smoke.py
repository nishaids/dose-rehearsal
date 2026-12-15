"""Manual one-provider checks using workstation credentials and the same idempotent job queue."""

import sys
import httpx
from backend.api.providers import ready


def main(kind):
    if kind not in ("adaption", "gemini", "elevenlabs"):
        raise SystemExit("Use adaption, gemini or elevenlabs")
    if not ready(kind):
        raise SystemExit("Pending credential and zero-cash confirmation")
    if kind == "elevenlabs":
        from scripts.tamil import generate

        return generate("samples")
    if kind == "gemini":
        from scripts.pair import check

        with httpx.Client(
            base_url="http://127.0.0.1:8766",
            headers={"x-dose-action": "local"},
            timeout=12,
        ) as client:
            return check(client, "live")
    if kind == "adaption":
        from adaption import Adaption

        with Adaption(timeout=15, max_retries=0) as api:
            api.autoscientist.list_models()
        print("Live model list reached. Training is a separate staff action.")
        return


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except Exception:
        raise SystemExit(
            "Smoke test unavailable. Check the counter server and provider access."
        )

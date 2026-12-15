"""Refresh an existing run only. No upload, job creation or inference calls."""

import time, json, os, hashlib
from datetime import datetime, timezone
from adaption import Adaption
from scripts.adaption_run import main
from backend.api import store as s

report = s.ROOT / "artifacts/adaption-run.json"


def checkpoint(rec):
    runid = rec["run"]
    out = s.HOME / ("checkpoint-" + runid + ".bin")
    with Adaption(timeout=60, max_retries=0) as api:
        actual = api.autoscientist.get(runid)
        assert (
            actual.status == "succeeded"
            and actual.model == rec["model"]
            and actual.dataset_id == rec["datasetId"]
        )
        data = {
            "model": actual.model,
            "run": actual.id,
            "updated": datetime.now(timezone.utc).isoformat(),
        }
        available = [m.id for m in api.models.list(type="hosted").data]
        data.update(
            baseListed=actual.model in available,
            runListed=any(runid in x for x in available),
        )
        status = s.ROOT / "artifacts/adaption-checkpoint.json"
        status.write_bytes(s.canon(data))
        if actual.download_available and not out.exists():
            tmp = out.with_suffix(".part")
            with api.autoscientist.with_streaming_response.download(runid) as response:
                with tmp.open("wb") as f:
                    for block in response.iter_bytes():
                        if f.tell() + len(block) > 2_000_000_000:
                            raise RuntimeError("Unexpectedly large adapter download")
                        f.write(block)
            if tmp.stat().st_size < 512:
                raise RuntimeError("Unexpectedly short checkpoint")
            os.replace(tmp, out)
        if out.exists():
            h = hashlib.sha256()
            with out.open("rb") as f:
                for block in iter(lambda: f.read(1048576), b""):
                    h.update(block)
            data.update(sha256=h.hexdigest(), bytes=out.stat().st_size)
            status.write_bytes(s.canon(data))


if __name__ == "__main__":
    initial = json.loads(report.read_bytes())
    assert initial.get("run")
    os.environ["ADAPTION_MODEL"] = initial["model"]
    for i in range(120):
        try:
            if json.loads(report.read_bytes())["run"] != initial["run"]:
                break
            main("status")
            current = json.loads(report.read_bytes())
        except Exception as e:
            print("Status unavailable", type(e).__name__, flush=True)
        else:
            if current["status"] == "succeeded":
                try:
                    checkpoint(current)
                except Exception as e:
                    print(
                        "Checkpoint verification pending", type(e).__name__, flush=True
                    )
                break
            if current["phase"] == "terminal":
                break
        time.sleep(120)

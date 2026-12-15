"""Staff-initiated hosted evaluation on frozen fictional rows only."""

import os, json, sys
from typing import Literal
from datetime import date
from adaption import Adaption
from backend.api import store as s
from backend.api.providers import ready
from backend.api.domain import Strict, extract
from ml.dataset import evaluate, DEST


class Prediction(Strict):
    pack: Literal["new", "old"] | None
    amount: Literal[1, 2, 3] | None
    unit: Literal["tablet"] | None
    time: Literal["morning", "evening"] | None
    food: Literal["after", "before"] | None
    start: date | None
    end: date | None
    stop: Literal["old"] | None


def infer(client, model, text):
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": text}],
        temperature=0,
        max_tokens=384,
    )
    output = Prediction.model_validate_json(
        response.choices[0].message.content
    ).model_dump(mode="json")
    baseline = extract(text)
    evidence = {
        k: [
            m
            for m in baseline["evidence"][k]
            if m.get("value") == v or (isinstance(v, str) and v in m["quote"])
        ]
        for k, v in output.items()
    }
    issues = [
        "Missing " + k
        for k in ("pack", "amount", "unit", "time", "stop")
        if output[k] is None
    ]
    issues += [
        "No supporting span for " + k
        for k, v in output.items()
        if v is not None and not evidence[k]
    ]
    return {"fields": output, "evidence": evidence, "issues": issues}


def run(mode):
    if not ready("adaption"):
        raise SystemExit("Pending authorised zero-cash Adaption access")
    if mode not in ("draft", "compare", "status"):
        raise SystemExit("Choose draft, compare or status")
    runid = os.environ["ADAPTION_RUN_ID"]
    with Adaption(timeout=20, max_retries=0) as api:
        run = api.autoscientist.get(runid)
        if mode == "status":
            print(run.id, run.status, run.model)
            return
        if run.status != "succeeded":
            raise SystemExit("Checkpoint unavailable")
        artifact = {
            "run": run.id,
            "base": run.model,
            "adapted": os.environ["ADAPTION_CHECKPOINT_ID"],
            "mode": mode,
        }
        if mode == "draft":
            note = "Pack B, evening after food. Stop old pack. Use new pack."
            artifact.update(
                input=note, prediction=infer(api, artifact["adapted"], note)
            )
        else:
            if os.getenv("DOSE_COMPARE_120_REQUESTS") != "confirmed":
                raise SystemExit("Confirm quota for 120 held-out requests")
            raw = (DEST / "test.jsonl").read_bytes()
            artifact["split"] = s.sha(raw)
            if (
                artifact["split"]
                != json.loads((DEST / "evaluation.json").read_bytes())["hashes"][
                    "test.jsonl"
                ]
            ):
                raise SystemExit("Held-out hash changed")
            rows = [json.loads(line) for line in raw.splitlines()]
            artifact["metrics"] = {"baseline": evaluate(rows, extract)}
            for engine in ("base", "adapted"):
                preds = {}
                for r in rows:
                    preds[r["text"]] = infer(api, artifact[engine], r["text"])
                artifact["metrics"][engine] = evaluate(rows, preds.__getitem__)
                artifact[engine + "Outputs"] = [
                    {"id": r["id"], "prediction": preds[r["text"]]} for r in rows
                ]
        path = s.HOME / ("adaption-" + mode + ".json")
        tmp = path.with_suffix(".tmp")
        tmp.write_bytes(s.canon(artifact))
        os.replace(tmp, path)
        print("Saved verified provider response to", path)


if __name__ == "__main__":
    try:
        run(sys.argv[1])
    except Exception:
        raise SystemExit(
            "Adaption request or output validation failed. Check the selected run, serving entitlement and model IDs."
        )

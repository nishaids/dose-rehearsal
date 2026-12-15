"""One operator-authorised synthetic run. Reuse the workstation job identity and ledger."""

import os, sys, time, json
from datetime import datetime, timezone
from adaption import Adaption
from ml.audit_labels import audit
from backend.api import store as s, providers as p


def main(mode):
    if mode not in ("prepare", "submit", "status"):
        raise SystemExit("Choose prepare, submit or status")
    if os.getenv("DOSE_ADAPTION_ZERO_CASH") != "confirmed" or not os.getenv(
        "ADAPTION_API_KEY"
    ):
        raise SystemExit("Confirm the account spending cap first")
    report = audit()
    os.environ["DOSE_LABELS_REVIEWED"] = "confirmed"
    cfg = p.config("adaption")
    model = cfg["model"]
    if not model:
        raise SystemExit("Set the eligible training model")
    inp = {"_authorised": True}
    job = s.sha(s.canon(["counter", "adaption", cfg, inp]))
    path = s.HOME / ("training-" + job + ".json")
    record = json.loads(path.read_bytes()) if path.exists() else {}
    evidence = s.ROOT / "artifacts/adaption-run.json"

    def save():
        out = {
            **cfg,
            **{k: v for k, v in record.items() if k != "dataset"},
            "datasetId": record.get("dataset"),
            "labelReview": report["reviewer"],
            "humanReview": report["humanReview"],
            "updated": datetime.now(timezone.utc).isoformat(),
        }
        tmp = path.with_suffix(".new")
        tmp.write_bytes(s.canon(record))
        os.replace(tmp, path)
        evidence.write_bytes(s.canon(out))

    with Adaption(timeout=35, max_retries=0) as api:
        if mode == "prepare":
            models = api.autoscientist.list_models().models
            assert any(m.id == model and "sft" in m.methods for m in models)
            if not record.get("dataset"):
                if any(s.HOME.glob("training-*.json")) or next(
                    iter(api.autoscientist.list(limit=1)), None
                ):
                    raise SystemExit("Reconcile prior jobs before uploading.")
                path.touch(exist_ok=False)
                record.update(phase="upload requested", priorRuns=0)
                save()
                up = api.datasets.upload_file(
                    str(s.ROOT / "ml/train.csv"),
                    name="Dose Rehearsal synthetic " + cfg["dataset"][:10],
                    processing_mode="raw",
                    column_mapping={"prompt": "instruction", "completion": "response"},
                )
                record.update(dataset=up.dataset_id, phase="uploaded")
                save()
            for _ in range(18):
                status = api.datasets.get_status(record["dataset"])
                if status.status in ("failed", "succeeded", "awaiting_input"):
                    break
                time.sleep(3)
            print("Upload", status.status, status.row_count, flush=True)
            if status.status != "succeeded" or status.row_count != 240:
                raise SystemExit("Verify dataset status")
            rec = api.autoscientist.recommend_hyperparams(
                dataset_id=record["dataset"],
                model=model,
                augmentation_domain_rows=760,
                augmentation_general_rows=0,
            )
            assert rec.model == model
            record.update(
                phase="prepared",
                trainingRows=240,
                augmentation=760,
                model=model,
                recipe=rec.hyperparams.model_dump(exclude_none=True, mode="json"),
            )
            save()
            print("Recommendation", model, record["recipe"])
            return
        if mode == "submit" and not record.get("run"):
            if (
                record.get("phase") != "prepared"
                or record.get("submissionAttempted")
                or record.get("model") != model
            ):
                raise SystemExit("Run not ready, check ledger")
            if next(iter(api.autoscientist.list(limit=1)), None):
                raise SystemExit("Another run exists, reconcile it first")
            result = p.run("adaption", {}, job)
            record = json.loads(path.read_bytes())
            if not record.get("run"):
                raise SystemExit("No run returned. Check account before retrying.")
        if not record.get("run"):
            raise SystemExit("No submitted run")
        run = api.autoscientist.get(record["run"])
        assert run.model == model
        record.update(
            phase="submitted" if run.status in ("pending", "running") else "terminal",
            status=run.status,
            iterations=run.iterations_completed,
            maxIterations=run.max_iterations,
            trainingMethod=run.training_method,
            downloadAvailable=run.download_available,
            providerWinRate=run.best_win_rate,
            providerMetric=(run.model_extra or {}).get("score_metric"),
            providerAccuracy=(run.model_extra or {}).get("best_accuracy"),
            createdAt=run.created_at.isoformat(),
            completedAt=run.completed_at.isoformat() if run.completed_at else None,
        )
        save()
        out = dict(
            state="live submission"
            if record["phase"] == "submitted"
            else "training " + run.status,
            iterations=run.iterations_completed,
            checkpointAvailable=run.download_available,
            run=run.id,
            status=run.status,
            **cfg,
            datasetId=record["dataset"],
        )
        with s.db(True) as c:
            c.execute(
                "insert into jobs values(?,?,?,?,?,?,?) on conflict(id) do update set result=excluded.result where jobs.status='finished'",
                (
                    job,
                    "counter",
                    "adaption",
                    json.dumps(inp),
                    "finished",
                    json.dumps(out),
                    time.time(),
                ),
            )
        print(run.id, run.status, model)


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except Exception as exc:
        status = getattr(exc, "status_code", None)
        body = getattr(exc, "body", None)
        msg = str(body).lower() if body else ""
        reason = next(
            (
                w
                for w in (
                    "insufficient credits",
                    "insufficient balance",
                    "insufficient",
                    "quota",
                    "permission",
                    "voucher",
                    "augmentation",
                    "column_mapping",
                    "minimum",
                    "limit",
                    "unsupported",
                    "not found",
                )
                if w in msg
            ),
            "unclassified",
        )
        error = {
            "operation": sys.argv[1],
            "status": status,
            "category": type(exc).__name__,
            "reason": reason,
        }
        (s.ROOT / "artifacts/adaption-error.json").write_bytes(s.canon(error))
        raise SystemExit(str(error))

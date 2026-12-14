"""Measure only synthetic data in an isolated process. No live provider calls."""
import argparse
import hashlib
import json
import math
import os
import statistics
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from scripts.tracking import now, DOC, ROOT


def stats(values):
    seq = sorted(values)
    return dict(n=len(seq), p50=round(statistics.median(seq), 3),
                p95=round(seq[math.ceil(.95 * len(seq)) - 1], 3),
                max=round(max(seq), 3))


def run_local():
    from server.domain import extract
    raw = (ROOT / "ml/test.jsonl").read_bytes()
    samples = list(map(json.loads, raw.splitlines()))
    train = {json.loads(x)["group"] for x in (ROOT/"ml/train.jsonl").read_bytes().splitlines()}
    fields, elapsed = {}, []
    tp = fp = tn = fn = covered = present = gaps = 0
    for row in samples:
        start = time.perf_counter()
        result = extract(row["text"])
        elapsed.append((time.perf_counter() - start) * 1000)
        if row["ambiguity"]:
            if result["issues"]: tp += 1
            else: fn += 1
        elif result["issues"]: fp += 1
        else: tn += 1
        for k, expected in row["labels"].items():
            predicted = result["fields"][k]
            m = fields.setdefault(k, dict(exact=0, tp=0, fp=0, fn=0, unsupported=0))
            match = predicted == expected
            m["exact"] += int(match)
            m["tp"] += int(match and predicted is not None)
            m["fp"] += int(not match and predicted is not None)
            m["fn"] += int(not match and expected is not None)
            m["unsupported"] += int(predicted is not None and expected is None)
            gaps += int(expected is None)
            if predicted is not None:
                present += 1
                covered += int(any(
                    row["text"][s["start"]:s["end"]] == s["quote"]
                    and s.get("value", str(predicted) if str(predicted) in s["quote"] else None) == predicted
                    for s in result["evidence"][k]))
    for m in fields.values():
        denom = 2*m["tp"]+m["fp"]+m["fn"]
        m["f1"] = round(2*m["tp"]/denom, 4) if denom else None
    return dict(testSha256=hashlib.sha256(raw).hexdigest(), rows=len(samples),
                overlapGroups=len(train & {x["group"] for x in samples}),
                exact=sum(x["exact"] for x in fields.values()), total=len(fields)*len(samples),
                unsupported=sum(x["unsupported"] for x in fields.values()), missing=gaps,
                ambiguity=dict(tp=tp,fp=fp,tn=tn,fn=fn), abstained=tp+fp, fields=fields,
                quoted=covered, populated=present, latencyMs=stats(elapsed))


def mixed_workload(app, primary, home):
    from fastapi.testclient import TestClient
    from scripts.walking import fixture_bundle, login_as
    from server import store as s
    from server.test_returns import sign, pub, sample
    from cryptography.hazmat.primitives.asymmetric import ec
    plan = fixture_bundle(Path(home) / "synthetic.dose")
    case = "/api/cases/" + s.CASE
    key = ec.generate_private_key(ec.SECP256R1())
    receipt = sign(key,plan)
    primary.post(case+"/device",json=dict(fingerprint=s.sha(pub(key)),proof=receipt)).raise_for_status()
    other = login_as(TestClient(app, headers={"x-dose-action":"local"}), "checker")
    version = primary.get(case).json()["version"]
    tasks = []
    for i in range(10):
        tasks.extend([
            (primary, "GET", case, None),
            (other, "POST", case+"/signed-return", receipt),
            (primary, "POST", case+"/signed-return", sign(key,plan,sample())),
            (other, "POST", case+"/jobs", dict(kind="gemini",confirmedSynthetic=True,
                version=version,image="after" if i%2 else "before")),
        ])
    def run(task):
        session, method, path, payload = task
        start = time.perf_counter()
        session.request(method,path,json=payload).raise_for_status()
        return (time.perf_counter()-start)*1000
    try:
        with ThreadPoolExecutor(max_workers=4) as pool:
            result=stats(list(pool.map(run,tasks)))
        until=time.monotonic()+10
        while time.monotonic()<until:
            with s.db() as db:
                jobs=db.execute("SELECT status,result FROM jobs").fetchall()
            if len(jobs)==2 and all(r["status"]=="finished" for r in jobs):
                break
            time.sleep(.1)
        assert len(jobs)==2 and all(json.loads(r["result"])["state"]=="local fallback" for r in jobs)
        with s.db() as db:
            counts = dict(db.execute("SELECT kind,count(*) FROM device_returns GROUP BY kind"))
        assert counts == {"practice":10,"receipt":1}
        return dict(requestMs=result,distinctReturns=counts,fallbackJobs=len(jobs),staff=2,workers=4)
    finally:
        other.close()


def bench(home):
    os.environ["DOSE_DATA"] = home
    for k in tuple(os.environ):
        if k.startswith(("GEMINI_", "ELEVENLABS_", "ADAPTION_")) or k.endswith("_ZERO_CASH"):
            del os.environ[k]
    from server import store as s
    if s.HOME.resolve() != Path(home).resolve():
        raise RuntimeError("Disposable benchmark subprocess required")
    from server.app import app
    from fastapi.testclient import TestClient
    from scripts.walking import login_as
    with TestClient(app, headers={"x-dose-action":"local"}) as client:
        login_as(client, "pharmacist")
        paths = ["/api/me", "/api/cases/"+s.CASE, "/api/evidence", "/api/patients"]
        def measure(path):
            start = time.perf_counter()
            client.get(path).raise_for_status()
            return (time.perf_counter()-start)*1000
        cold = measure(paths[2])
        single = {p.replace(s.CASE, "{id}"):stats([measure(p) for _ in range(20)]) for p in paths}
        with ThreadPoolExecutor(max_workers=4) as pool:
            parallel = stats(list(pool.map(measure, paths*20)))
        with s.db() as db:
            sql = "SELECT * FROM jobs WHERE clinic=? ORDER BY created DESC"
            query = [r[3] for r in db.execute("EXPLAIN QUERY PLAN "+sql, ("counter",))]
        return dict(at=now(),mixed=mixed_workload(app, client, home),local=run_local(),coldEvidenceMs=round(cold,3),
                    apiMs=single,concurrentMs=parallel,jobsPlan=query)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("stage", choices=["before","after"])
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="dose-perf-") as tmp:
        data = bench(tmp)
    output = DOC / ("performance-" + args.stage + ".json")
    output.write_text(json.dumps(data, indent=2)+"\n", encoding="utf8")
    print(data["apiMs"], data["concurrentMs"], data["jobsPlan"])
    print({k:v for k,v in data["local"].items() if k!="fields"})

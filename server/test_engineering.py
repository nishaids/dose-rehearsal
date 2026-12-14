import json
import pytest
from scripts.tracking import DOC, STATE, read, records, summarize
from scripts.walking import login_as
from .test_acceptance import env
from . import engineering, store as s


def test_evidence_acl_counts_and_provenance(env):
    c, _ = env
    report = c.get("/api/engineering").raise_for_status().json()
    data = json.loads(read(STATE))
    assert report["totals"] == summarize(data)["percentages"]
    assert len(report["items"]) == len(records(data))
    assert len(report["competitors"]) == 8
    assert report["benchmark"]["local"]["testSha256"] == s.sha((s.ROOT/"ml/test.jsonl").read_bytes())
    assert not any(k in json.dumps(report) for k in ("demo-logins", "issuer.pem", "privateKey", "VIT-2041-778"))
    login_as(c, "presenter")
    assert c.get("/api/engineering").status_code == 403
    c.post("/api/logout")
    assert c.get("/api/engineering").status_code == 401


def test_score_arithmetic(monkeypatch):
    bad = read(DOC.parent/"COMPETITOR_BENCHMARK.md").replace("34/36", "35/36")
    monkeypatch.setattr(engineering,"read",lambda _:bad)
    with pytest.raises(ValueError,match="arithmetic"):
        engineering.comparisons()


def test_public_fixture_cache_invalidates_by_content(tmp_path, monkeypatch):
    from .operations import fixture_evidence
    for filename in ("retake-before.jpg","new.jpg","transitions.json"):
        (tmp_path/filename).write_bytes((s.FIX/filename).read_bytes())
    monkeypatch.setattr(s,"FIX",tmp_path)
    first=fixture_evidence()
    assert fixture_evidence() is first
    (tmp_path/"new.jpg").write_bytes((tmp_path/"retake-before.jpg").read_bytes())
    second=fixture_evidence()
    assert second is not first and second["localPhoto"]["after"]["flag"]=="blur"

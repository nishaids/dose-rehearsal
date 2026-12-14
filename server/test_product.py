import pytest
from scripts.walking import fixture_bundle, release_fixture
from .test_acceptance import env
from .test_safety import review
from . import store as s


def scan(c, url, code):
    state = c.get(url).json()
    return c.post(url+"/product", json={"version":state["version"],"code":code}).raise_for_status().json()


@pytest.mark.parametrize("code,field", [
    ("SIM-B-2","strength"),("SIM-B-XR","formulation"),("SIM-A","identifier"),
    ("SIM-UNKNOWN",None),("SΙM-B",None),
])
def test_quarantine_rechecks_active_export_and_permits_withdrawal(env,tmp_path,code,field):
    c, url = env
    fixture_bundle(tmp_path/"fixture.dose")
    release_fixture(c,url)
    assert c.get(url+"/bundle/1").status_code == 200
    result = scan(c,url,code)
    assert result["quarantine"]
    assert field in result["differing"] if field else result["state"] == "uncertain"
    assert review(c,url).status_code == 422
    assert c.get(url+"/bundle/1").status_code == 422
    assert not scan(c,url,"SIM-B")["quarantine"]
    assert c.get(url+"/bundle/1").status_code == 409
    assert review(c,url).status_code == 200
    assert scan(c,url,code)["quarantine"]
    state = c.get(url).json()
    assert not state["reviewed"]
    v=dict(version=state["version"])
    assert c.post(url+"/approve",json=v).status_code == 422
    assert c.post(url+"/withdraw",json=v).status_code == 200
    assert c.get(url+"/bundle/2").status_code == 200


def test_scope_and_integrity(env,tmp_path):
    c,url=env
    fixture_bundle(tmp_path/"fixture.dose")
    release_fixture(c,url)
    assert c.post(url+"/product",json=dict(version=1,code="SIM-B")).status_code==409
    with s.db(True) as db:
        db.execute("UPDATE audit SET data=json_set(data,'$.review.authorization.product.code','SIM-A') WHERE event='approve'")
    assert c.get(url+"/bundle/1").status_code == 409


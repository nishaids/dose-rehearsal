from .test_returns import paired, sample, sign
from .test_acceptance import env
from scripts.walking import login_as


def test_follow_up_scope_and_concurrency(paired):
    c,u,plan,key=paired
    original = c.get(u).json()
    body=sample()
    path=u+"/follow-up/"+body["id"]
    action=dict(version=original["version"],previous=0,action="escalate",
                reason="Arrange a supervised fictional pack check.")
    assert c.post(path,json=action).status_code==404
    c.post(u+"/signed-return",json=sign(key,plan,body)).raise_for_status()
    assert c.get(u+"/impact").json()["needsAttention"]==1
    assert c.post(path,json={**action,"action":"review_complete"}).status_code==422
    assert c.post(path,json=action).json()["localOnly"]
    assert c.post(path,json=action).status_code==409
    event=c.get(u+"/impact").json()["sessions"][0]["intervention"]
    assert event["actor"]=="pharmacist"
    done=dict(action,previous=event["id"],action="review_complete")
    assert c.post(path,json=done).is_success
    assert c.get(u+"/impact").json()["needsAttention"]==0
    assert c.post(path,json=done).status_code==409
    assert c.get(u).json()==original
    login_as(c,"second")
    assert c.post(path,json=action).status_code==404
    login_as(c,"presenter")
    assert c.post(path,json=action).status_code==403


def test_old_plan_cannot_be_rehearsed(paired):
    c,u,plan,key=paired
    old=sample()
    c.post(u+"/signed-return",json=sign(key,plan,old)).raise_for_status()
    c.post(u+"/withdraw",json={"version":c.get(u).json()["version"]}).raise_for_status()
    data=c.get(u+"/impact").json()
    assert data["signedDeviceSessions"]==0 and data["needsAttention"]==1
    path=u+"/follow-up/"+old["id"]
    action=dict(version=c.get(u).json()["version"],previous=0,action="rehearse_again",
                reason="Training scenario subsequent to withdrawal.")
    assert c.post(path,json=action).status_code==409
    assert c.post(path,json=dict(action,action="escalate")).is_success


def test_unsigned_return_never_enters_signed_queue(paired):
    c,u,_,_=paired
    body=sample()
    c.post("/api/results",json=body).raise_for_status()
    assert c.get(u+"/impact").json()["needsAttention"]==0
    assert c.post(u+"/follow-up/"+body["id"],json=dict(
        version=c.get(u).json()["version"],previous=0,action="escalate",
        reason="Testing untrusted file isolation.")).status_code==404


def test_public_facts_match_source():
    import json
    from scripts.public_facts import facts,TARGET
    assert facts()==json.loads(TARGET.read_bytes())

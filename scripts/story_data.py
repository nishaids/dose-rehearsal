"""Export only verified fictional content for the offline public walkthrough."""
import json,zipfile,shutil
from backend.api import store as s
from scripts.approved_demo import verify,NAME
from backend.api.domain import extract
out=s.ROOT/"artifacts"
web=s.ROOT/"frontend/web"
def load(name):return json.loads((out/name).read_bytes())
def publish():
    package=out/NAME
    release=load("sarah-release.json")
    assert s.sha(package.read_bytes())==release["bundleSha256"]
    with zipfile.ZipFile(package) as f:
        plan=verify(f)
    assert plan["status"]=="active" and plan["revision"]==4 and plan["pack"]=="new"
    for img in ("old.jpg","new.jpg"):
        assert s.sha((s.FIX/img).read_bytes())==plan["media"][img]
    pair=load("gemini-pair.json")
    assert pair["realPair"] and all(x["result"]["state"]=="live" for x in pair["records"])
    assert pair["records"][0]["result"]["imagePair"]==[s.sha((s.FIX/img).read_bytes()) for img in ("retake-before.jpg","new.jpg")]
    run=load("adaption-run.json")
    device=load("sarah-device.json")
    assert device["bundle"]==release["bundleSha256"] and device["verifiedMedia"]==plan["media"] and device["coldRestart"] and device["airplane"]
    source="Pack B, evening after food."
    stop="Stop old pack. Use new pack."
    clarified="Use new pack, one tablet, evening after food. Stop old pack."
    draft=extract(source+" "+stop)
    final=extract(clarified)
    assert draft["fields"]["amount"] is None and all(final["fields"][k]==plan[k] for k in ("amount","pack","time","food"))
    data=dict(plan=plan,source=source,stop=stop,draft=draft,clarification=clarified,release=release,
      photos=[x["result"]["photo"] for x in pair["records"]],model=pair["records"][0]["result"]["model"],
      adaption={k:run[k] for k in ("run","model","status","iterations","providerWinRate")},
      device={k:device[k] for k in ("revision","airplane","coldRestart","mutedAVD","playback","previousRevision")})
    (web/"src/case.json").write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding="utf8")
    shutil.copyfile(package,web/"public/Meena-r4.dose")
    shutil.copyfile(out/"sarah-airplane.png",web/"public/android-airplane.png")
if __name__=="__main__":publish()

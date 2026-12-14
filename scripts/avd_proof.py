"""Exercise signed export on the isolated DoseV3 AVD after scripts.emulator_journey."""
import base64
import json
import os
import re
import time
import tempfile
import zipfile
from pathlib import Path

from scripts.emulator_journey import ROOT, nodes, run, unlock_staff, screenshot

PKG="org.techphantoms.dose"


def labels():
    return [n for n in nodes() if n.get("text") and n.get("password")!="true"]


def select(n):
    x,y,r,b=map(int,re.findall(r"\d+",n.get("bounds")))
    run("shell","input","tap",(x+r)//2,(y+b)//2)


def find(name,scroll=False,last=False):
    for _ in range(12):
        found=[n for n in labels() if n.get("text").casefold()==name.casefold()]
        if found:
            return found[-1] if last else found[0]
        if scroll:
            run("shell","input","swipe","320","1070","320","310","340")
    raise RuntimeError("Missing control "+name)


def export(name,prefix):
    select(find(name,True,True))
    time.sleep(2)
    select(find("Save",last=True))
    time.sleep(3)
    files=run("shell","ls","-t","/sdcard/Download").splitlines()
    path=next(f for f in files if f.startswith(prefix) and f.endswith(".json"))
    return json.loads(run("exec-out","cat","/sdcard/Download/"+path,raw=True))


def capture():
    run("shell","am","force-stop",PKG)
    run("shell","am","start","-W","-n",PKG+"/.MainActivity")
    unlock_staff()
    find("Import signed plan")
    print("PASS persistent device PIN unlock",flush=True)
    for _ in range(6):
        run("shell","input","swipe","320","1090","320","210","310")
    screenshot("phone-proof")
    select(find("Show device fingerprint",True))
    run("shell","input","swipe","320","1090","320","210","310")
    fingerprint=next(x for n in labels() if re.fullmatch("[0-9a-f]{64}",x:=n.get("text").replace(" ","")))
    print("PASS phone displayed Keystore fingerprint",flush=True)
    receipt=export("Export signed installation receipt","receipt-r")
    print("PASS receipt saved",flush=True)
    practice=export("Export signed practice","signed-practice-")
    print("PASS practice saved",flush=True)
    return fingerprint,receipt,practice


def verify(temporary,fingerprint,receipt,practice):
    os.environ["DOSE_DATA"]=temporary
    from server import store as s
    from server.app import app
    from scripts.walking import login_as
    from fastapi.testclient import TestClient
    from cryptography.hazmat.primitives import hashes,serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    assert s.HOME.resolve()==Path(temporary).resolve()
    with zipfile.ZipFile(ROOT/"artifacts/engineering-fixture.dose") as z:
        raw=z.read("manifest.json")
        sig=z.read("signature.der")
        public=ROOT/"apps/android/app/src/main/res/raw/issuer.der"
        serialization.load_der_public_key(public.read_bytes()).verify(sig,raw,ec.ECDSA(hashes.SHA256()))
        plan=json.loads(raw)
        assert plan["caseId"]==s.CASE and plan["revision"]==1
    with s.db(True) as c:
        original=c.execute("SELECT patient_id FROM cases WHERE id=?",(s.CASE,)).fetchone()[0]
        c.execute("PRAGMA defer_foreign_keys=ON")
        c.execute("UPDATE patients SET id=? WHERE id=?",(plan["patient"],original))
        c.execute("UPDATE cases SET patient_id=? WHERE id=?",(plan["patient"],s.CASE))
        c.execute("INSERT INTO revisions VALUES(?,?,?,?,?,?,?)",(s.CASE,1,raw,sig,"{}","checker",time.time()))
    c=login_as(TestClient(app,headers={"x-dose-action":"local"}),"pharmacist")
    url="/api/cases/"+s.CASE
    assert c.post(url+"/signed-return",json=receipt).status_code==403
    c.post(url+"/device",json=dict(fingerprint=fingerprint,proof=receipt)).raise_for_status()
    for item in (receipt,practice):
        result=c.post(url+"/signed-return",json=item).raise_for_status().json()
        assert result["verified"] and not result["duplicate"]
        assert c.post(url+"/signed-return",json=item).json()["duplicate"]
    assert result["scores"]==[["extra_old_pack"],[]],result.get("scores")
    assert c.get(url+"/device").json()["acknowledged"]
    c.delete(url+"/device/"+fingerprint).raise_for_status()
    assert c.post(url+"/signed-return",json=practice).status_code==403
    print("PASS Keystore receipt, enrollment, signed mismatch and corrected match, duplicate, revocation")


if __name__=="__main__":
    if os.getenv("DOSE_TEST_AVD")!="DoseV3" or run("emu","avd","name").splitlines()[0]!="DoseV3":
        raise SystemExit("Disposable DoseV3 required")
    with tempfile.TemporaryDirectory(prefix="avd-verify-") as tmp:
        verify(tmp,*capture())


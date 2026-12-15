"""Pipe browser requests through the real ASGI app with a disposable clinic and signer."""
import base64
import json
import os
import sys
import tempfile

from fastapi.testclient import TestClient

with tempfile.TemporaryDirectory(prefix="dose-ui-") as temp:
    for k in tuple(os.environ):
        if k.startswith("DOSE_") or any(x in k for x in ("GEMINI","ADAPTION","ELEVENLABS")):
            del os.environ[k]
    os.environ["DOSE_DATA"] = temp
    from backend.api.app import app
    from backend.api import store as s

    assert str(s.HOME) == temp
    with TestClient(app) as client:
        for line in sys.stdin:
            req = json.loads(line)
            path = req["path"]
            assert path.startswith("/api/") and "/jobs" not in path
            body = base64.b64decode(req["body"])
            if path == "/api/login":
                login = json.loads(body)
                assert login == dict(name="pharmacist",password="fixture")
                login["password"] = json.loads((s.HOME/"demo-logins.json").read_bytes())["pharmacist"]
                body = s.canon(login)
            r = client.request(req["method"],path,content=body,headers=req["headers"])
            print(json.dumps(dict(status=r.status_code,headers={k:v for k,v in r.headers.items()
                    if k in ("content-type","content-disposition","accept-ranges","content-range")},
                    body=base64.b64encode(r.content).decode("ascii"))),flush=True)

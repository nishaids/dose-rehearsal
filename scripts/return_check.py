"""Continue after device_check. Use a disposable workstation with the same public issuer."""

from scripts.emulator_journey import ROOT, run, tap, nodes, screenshot
from scripts.walking import fixture_bundle
from backend.api import store as s
from pathlib import Path
import tempfile, shutil, json, re, time


def press_last(label):
    choices = [n for n in nodes() if n.get("text") == label]
    x, y, X, Y = map(int, re.findall(r"\d+", choices[-1].get("bounds")))
    run("shell", "input", "tap", (x + X) // 2, (y + Y) // 2)


def alarms():
    return [
        line
        for line in run("shell", "dumpsys", "alarm").splitlines()
        if "RTC_WAKEUP #" in line and "org.techphantoms.dose" in line
    ]


def exercise(folder):
    s.HOME = folder
    shutil.copy(ROOT / ".private/issuer.pem", folder / "issuer.pem")
    s.setup()
    from fastapi.testclient import TestClient
    from backend.api.app import app

    fixture_bundle(folder / "one.dose")
    c = TestClient(app, headers={"x-dose-action": "local"})
    c.post(
        "/api/login",
        json={
            "name": "pharmacist",
            "password": json.loads((folder / "demo-logins.json").read_bytes())[
                "pharmacist"
            ],
        },
    ).raise_for_status()
    url = "/api/cases/" + s.CASE
    run("shell", "input", "swipe", "365", "1000", "365", "200", "420")
    time.sleep(1)
    press_last("Return this summary")
    time.sleep(2)
    labels = [n.get("text") for n in nodes()]
    save = next(text for text in labels if text.lower() == "save")
    press_last(save)
    time.sleep(3)
    names = run("shell", "ls", "-t", "/sdcard/Download").splitlines()
    name = next(n for n in names if n.startswith("practice-") and n.endswith(".json"))
    data = json.loads(run("shell", "cat", "/sdcard/Download/" + name))
    result = c.post("/api/results", json=data).raise_for_status().json()
    assert result["scores"] == [["extra_old_pack"], []], result
    assert c.post("/api/results", json=data).json()["duplicate"]
    print(
        "Offline Android summary returned through the file picker. Exact mismatch and retry, duplicate ignored.",
        flush=True,
    )
    prev = alarms()
    assert len(prev) == 1
    r = c.get(url).json()
    d = r["draft"]
    d["clock"] = "19:30"
    c.put(url, json={"version": r["version"], "draft": d}).raise_for_status()
    c.post(
        url + "/review",
        json={
            "version": r["version"] + 1,
            "audio": d["audio"],
            "fluent": True,
            "heard": True,
            "fields": True,
        },
    ).raise_for_status()
    c.post(url + "/approve", json={"version": r["version"] + 2}).raise_for_status()
    c.post(url + "/withdraw", json={"version": r["version"] + 3}).raise_for_status()
    for rev in (2, 3):
        name = f"Update-{rev}.dose"
        path = folder / name
        path.write_bytes(c.get(url + f"/bundle/{rev}").raise_for_status().content)
        run("push", path, "/sdcard/Download/" + name)
        for _ in range(3):
            run("shell", "input", "swipe", "350", "200", "350", "1100", "350")
        tap("Import signed plan")
        tap(name)
        time.sleep(3)
        assert any(f"Installed revision {rev}" in n.get("text", "") for n in nodes())
        screenshot("android-revision-" + str(rev))
        assert not any(
            "NotificationRecord(" in line and "pkg=org.techphantoms.dose" in line
            for line in run("shell", "dumpsys", "notification").splitlines()
        ), "Superseded alert still posted"
        if rev == 2:
            (ROOT / "artifacts/engineering-r2.dose").write_bytes(path.read_bytes())
        after = alarms()
        if rev == 2:
            assert (
                len(after) == 1
                and re.search(r"origWhen (\d+)", after[0])[1]
                != re.search(r"origWhen (\d+)", prev[0])[1]
            )
            print(
                "Revision 2 installed with exactly one changed RTC alarm.", flush=True
            )
            pkg = "org.techphantoms.dose"
            run("shell", "cmd", "connectivity", "airplane-mode", "enable")
            assert (
                run("shell", "settings", "get", "global", "airplane_mode_on").strip()
                == "1"
            )
            run("shell", "am", "force-stop", pkg)
            run("shell", "am", "start", "-n", pkg + "/.MainActivity")
            tap("வழிகாட்டியைக் கேட்க")
            tap("தமிழில் மீண்டும் கேட்க")
            media = run("shell", "dumpsys", "audio")
            assert "state:started" in media or pkg in media
            screenshot("android-r2-airplane")
            run("shell", "am", "force-stop", pkg)
            run("shell", "am", "start", "-n", pkg + "/.MainActivity")
            time.sleep(3)
            tap("பணியாளர்")
            tap("android.widget.EditText")
            run(
                "shell",
                "input",
                "text",
                (ROOT / ".private/device-pin.txt").read_text().strip(),
            )
            run("shell", "input", "keyevent", "4")
            tap("Unlock")
            assert any("Installed revision 2" in n.get("text", "") for n in nodes())
            assert len(alarms()) == 1
            print(
                "Airplane mode cold start, replay control and persisted revision 2 with one RTC alarm.",
                flush=True,
            )
        else:
            assert not after
            print(
                "Withdrawal revision 3 installed. Zero package RTC alarms remain.",
                flush=True,
            )


if __name__ == "__main__":
    assert run("emu", "avd", "name").splitlines()[0].strip() == "Dose"
    with tempfile.TemporaryDirectory() as tmp:
        exercise(Path(tmp))

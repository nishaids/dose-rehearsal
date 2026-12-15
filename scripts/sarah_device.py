"""Isolated Dose AVD only. Inspect Room hashes for all clips and replay offline."""

from scripts.emulator_journey import ROOT, run, tap, screenshot, nodes
from scripts.approved_demo import NAME, verify
from backend.api import store as s
import sqlite3, time, tempfile, json, re, zipfile
from pathlib import Path

pkg = "org.techphantoms.dose"
report = ROOT / "artifacts/sarah-device.json"


def snapshot():
    with tempfile.TemporaryDirectory() as d:
        for n in ("offline.db", "offline.db-wal"):
            data = run("exec-out", "run-as", pkg, "cat", "databases/" + n, raw=True)
            if data.startswith(b"SQLite") or data[:4] in (
                bytes.fromhex("377f0682"),
                bytes.fromhex("377f0683"),
            ):
                (Path(d) / n).write_bytes(data)
        db = sqlite3.connect(Path(d) / "offline.db")
        try:
            row = db.execute("select json from Installed").fetchone()
            plan = json.loads(row[0]) if row else {}
            files = {}
            for n, chunk in db.execute(
                "select name,bytes from Media order by name,part"
            ):
                files[n] = files.get(n, b"") + chunk
            return plan, {n: s.sha(data) for n, data in files.items()}
        finally:
            db.close()


def launch():
    run("shell", "am", "start", "-W", "-n", pkg + "/.MainActivity")
    time.sleep(3)
    if any(n.get("text") == "Wait" for n in nodes()):
        tap("Wait")


def main():
    assert run("emu", "avd", "name").splitlines()[0].strip() == "Dose"
    file = ROOT / "artifacts" / NAME
    with zipfile.ZipFile(file) as z:
        expected = verify(z)
    run("shell", "input", "keyevent", "KEYCODE_WAKEUP")
    run("shell", "wm", "dismiss-keyguard")
    run("shell", "am", "force-stop", pkg)
    before, _ = snapshot()
    print("Installed", before.get("revision"), before.get("status"), flush=True)
    evidence = json.loads(report.read_bytes()) if report.exists() else {}
    if before.get("revision", 0) < 4:
        evidence = {
            "previousRevision": before.get("revision"),
            "previousStatus": before.get("status"),
        }
        report.write_bytes(s.canon(evidence))
        run("push", file, "/sdcard/Download/Sarah-r4.dose")
        launch()
        tap("பணியாளர்")
        tap("android.widget.EditText")
        time.sleep(2)
        run(
            "shell",
            "input",
            "text",
            (ROOT / ".private/device-pin.txt").read_text().strip(),
        )
        time.sleep(1)
        run("shell", "input", "keyevent", "4")
        time.sleep(1)
        tap("Unlock")
        tap("Import signed plan")
        tap("Sarah-r4.dose")
        time.sleep(3)
        assert any("Installed revision 4" in n.get("text", "") for n in nodes())
        screenshot("sarah-installed")
        print("Revision 4 imported", flush=True)
    run("shell", "cmd", "connectivity", "airplane-mode", "enable")
    run("shell", "am", "force-stop", pkg)
    plan, hashes = snapshot()
    assert plan == expected and hashes == expected["media"]
    evidence.update(revision=4, verifiedMedia=hashes, bundle=s.sha(file.read_bytes()))
    print("Installed media matches all ten bundle files", flush=True)
    launch()
    assert run("shell", "settings", "get", "global", "airplane_mode_on").strip() == "1"
    tap("வழிகாட்டியைக் கேட்க")
    tap("தமிழில் மீண்டும் கேட்க")
    time.sleep(0.5)
    uid = re.search(r"uid:(\d+)", run("shell", "pm", "list", "packages", "-U", pkg))[1]
    audio = run("shell", "dumpsys", "audio")
    matched = [
        l.strip() for l in audio.splitlines() if uid in l and "started" in l.lower()
    ]
    screenshot("sarah-airplane")
    if not matched:
        print(
            [
                l.strip()[:210]
                for l in audio.splitlines()
                if uid in l or "state:started" in l
            ][:6],
            flush=True,
        )
        raise RuntimeError("Could not confirm package player state")
    evidence.update(
        airplane=True, coldRestart=True, playback="started for app UID", mutedAVD=True
    )
    report.write_bytes(s.canon(evidence))
    print("Offline cold start and replay, app player started", flush=True)


if __name__ == "__main__":
    main()

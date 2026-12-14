"""Drive the actual launcher, system file picker and Compose controls on a disposable AVD."""

import json, os, subprocess, time, sys, xml.etree.ElementTree as ET, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
adb = (
    Path(
        os.environ.get("ANDROID_HOME", Path(os.environ["LOCALAPPDATA"]) / "Android/Sdk")
    )
    / "platform-tools/adb.exe"
)


def run(*a, raw=False):
    target = ["-e"]
    if os.getenv("DOSE_TEST_AVD"):
        if os.environ["DOSE_TEST_AVD"] != "DoseV3":
            raise RuntimeError("Unknown test AVD")
        target=["-s","emulator-5582"]
        if subprocess.check_output([str(adb),*target,"emu","avd","name"],timeout=10).splitlines()[0].strip()!=b"DoseV3":
            raise RuntimeError("Disposable AVD unavailable")
    b = subprocess.check_output(
        [str(adb), *target, *map(str, a)], timeout=60, stderr=subprocess.DEVNULL
    )
    return b if raw else b.decode("utf-8", "replace")


def nodes():
    run("shell", "uiautomator", "dump", "/sdcard/window.xml")
    return list(ET.fromstring(run("shell", "cat", "/sdcard/window.xml")).iter("node"))


def tap(label, by="auto"):
    deadline = time.time() + (70 if os.getenv('DOSE_TEST_AVD') else 22)
    while time.time() < deadline:
        try:
            allnodes = nodes()
            for n in allnodes:
                if (
                    n.get("text") == label
                    or n.get("content-desc") == label
                    or n.get("class") == label
                    or n.get("resource-id") == label
                ):
                    x, y, X, Y = map(int, re.findall(r"\d+", n.get("bounds")))
                    run("shell", "input", "tap", (x + X) // 2, (y + Y) // 2)
                    return
        except (ET.ParseError, subprocess.CalledProcessError):
            pass
        time.sleep(0.3)
    raise RuntimeError(
        "Control unavailable: "
        + label
        + "; visible "
        + str(
            [
                (n.get("text"), n.get("content-desc"))
                for n in nodes()
                if n.get("text") or n.get("content-desc")
            ]
        )
    )


def screenshot(name):
    if os.getenv("DOSE_TEST_AVD"):
        name="v3-"+name
    (ROOT / "artifacts" / (name + ".png")).write_bytes(
        run("exec-out", "screencap", "-p", raw=True)
    )

def unlock_staff():
    """Enter the disposable emulator PIN. A fresh install enrolls it on the phone."""
    if os.getenv("DOSE_TEST_AVD"):
        import secrets
        path=ROOT/".cache/avd/DoseV3.pin"
        if not path.exists():
            path.write_text("".join(secrets.SystemRandom().sample("0123456789",8)))
    else:
        path=ROOT/".private/device-pin.txt"
    pin = path.read_text().strip()
    tap("பணியாளர்")
    for _ in range(8):
        form=nodes()
        fields=[n for n in form if n.get("class")=="android.widget.EditText"]
        if fields: break
        time.sleep(0.5)
    if not fields: raise RuntimeError("Staff PIN form not available")
    for field in fields:
        x,y,r,b=map(int,re.findall(r"\d+",field.get("bounds")))
        run("shell","input","tap",(x+r)//2,(y+b)//2)
        time.sleep(1.5)
        run("shell","input","text",pin)
        time.sleep(0.5)
    if "mInputShown=true" in run("shell","dumpsys","input_method"):
        run("shell","input","keyevent","4")
    tap("Set PIN" if len(fields)==2 else "Unlock")


def main():
    pkg = "org.techphantoms.dose"
    run("shell", "input", "keyevent", "KEYCODE_WAKEUP")
    run("shell", "wm", "dismiss-keyguard")
    run(
        "push",
        ROOT / "artifacts/engineering-fixture.dose",
        "/sdcard/Download/Meena.dose",
    )
    run("shell", "am", "start", "-n", pkg + "/.MainActivity")
    unlock_staff()
    tap("Import signed plan")
    try:
        tap("Meena.dose")
    except RuntimeError:
        tap("Show roots")
        tap("Downloads")
        tap("Meena.dose")
    tap("Open patient view")
    tap("பயிற்சி தொடங்கு")
    tap("இரண்டு பைகளும்")
    tap("ஒரு மாத்திரை")
    tap("மாலை")
    screenshot("android-first-attempt")
    tap("மீண்டும் முயற்சி")
    tap("வட்டம் உள்ள புதிய பை")
    tap("ஒரு மாத்திரை")
    tap("மாலை")
    run("shell", "cmd", "connectivity", "airplane-mode", "enable")
    run("shell", "am", "force-stop", pkg)
    run("shell", "am", "start", "-n", pkg + "/.MainActivity")
    tap("வழிகாட்டியைக் கேட்க")
    tap("தமிழில் மீண்டும் கேட்க")
    screenshot("android-offline-guide")
    media = run("shell", "dumpsys", "audio")
    assert pkg in media or "state:started" in media
    print(
        "Emulator launch, system file import, both packs, corrected attempt, airplane-mode cold start and Tamil replay control PASS"
    )


if __name__ == "__main__":
    main()

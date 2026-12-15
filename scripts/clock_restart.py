"""Clock hold across a reboot, staff confirmation and a zone change on DoseV3.

Set DOSE_TEST_AVD=DoseV3. Uses stored device state and the alarm manager, so a
post-reboot System UI stall does not hide the result. The staff confirmation
button is the only step that needs the screen.
"""

import re
import time
import datetime

from scripts.emulator_journey import ROOT, run, nodes, tap, unlock_staff

PKG = "org.techphantoms.dose"
PREFS = "/data/data/%s/shared_prefs/device.xml" % PKG
import os
import xml.etree.ElementTree as ET


def prefs():
    xml = ET.fromstring(run("shell", "run-as", PKG, "cat", PREFS))
    return {el.get("name"): el.get("value", el.text) for el in xml
            if el.get("name") in {"clockHold", "clockHeld", "remind", "due"}}


def alarms():
    dump = run("shell", "dumpsys", "alarm")
    return sum(
        1
        for line in dump.splitlines()
        if PKG in line and line.lstrip().startswith(("RTC_", "ELAPSED"))
    )


def texts():
    return [n.get("text") for n in nodes() if n.get("text")]


def start_app():
    run("shell", "am", "force-stop", PKG)
    run("shell", "am", "start", "-W", "-n", PKG + "/.MainActivity")
    time.sleep(9)


def state():
    p = prefs()
    return p.get("clockHold", ""), p.get("due", ""), alarms()


def unlock():
    pin = (ROOT / ".cache/avd/DoseV3.pin").read_text().strip()
    for _ in range(3):
        if "Pharmacist unlock" not in texts():
            return
        field = next(n for n in nodes() if n.get("class") == "android.widget.EditText")
        x, y, r, b = map(int, re.findall(r"\d+", field.get("bounds")))
        run("shell", "input", "tap", (x + r) // 2, (y + b) // 2)
        time.sleep(1)
        run("shell", "input", "text", pin)
        time.sleep(1)
        if "mInputShown=true" in run("shell", "dumpsys", "input_method"):
            run("shell", "input", "keyevent", "4")
        tap("Unlock")
        time.sleep(3)


def staff_screen():
    for _ in range(4):
        shown = texts()
        if any(t.startswith("Counter handoff") for t in shown):
            return True
        if any(t.endswith("isn't responding") for t in shown):
            tap("Wait")
            time.sleep(4)
            continue
        if "Pharmacist unlock" in shown:
            unlock()
        elif "Open patient view" in shown or "பணியாளர்" in shown:
            unlock_staff()
        elif "பணியாளர்" in [n.get("content-desc") for n in nodes()] or not shown:
            # The patient home has icon controls only. The gear opens staff unlock.
            tap("பணியாளர்")
        else:
            run("shell", "am", "start", "-n", PKG + "/.MainActivity")
        time.sleep(5)
    return any(t.startswith("Counter handoff") for t in texts())


def confirm():
    if not staff_screen():
        return False
    for _ in range(16):
        shown = texts()
        if "Confirm device time" in shown and any("paused until" in t for t in shown):
            print("PASS visible staff hold and confirmation control", flush=True)
            tap("Confirm device time")
            time.sleep(4)
            return True
        if any(t.startswith("Approved clock") for t in shown) or any(
            "paused until" in t for t in shown
        ):
            run("shell", "input", "swipe", "360", "1000", "360", "700", "300")
        else:
            run("shell", "input", "swipe", "360", "1080", "360", "260", "260")
        time.sleep(0.8)
    return False


def wait_state(label, expected):
    for _ in range(12):
        hold, due, count = state()
        if (bool(hold), bool(due), count) == expected:
            print("PASS", label, "held", bool(hold), "alarms", count, flush=True)
            return
        time.sleep(1)
    raise RuntimeError(label)


def epoch():
    return int(run("shell", "date", "+%s").strip())


def set_time(target):
    stamp = datetime.datetime.fromtimestamp(target, datetime.timezone.utc)
    run("shell", "date", "-u", stamp.strftime("%m%d%H%M%Y.%S"))
    if abs(epoch() - target) > 6:
        raise RuntimeError("emulator epoch mismatch")
    run("shell", "am", "broadcast", "-a", "android.intent.action.TIME_SET")
    time.sleep(2)


def zone(name):
    run("shell", "cmd", "alarm", "set-timezone", name)
    if run("shell", "getprop", "persist.sys.timezone").strip() != name:
        raise RuntimeError("Emulator timezone did not change")
    time.sleep(3)


def root():
    run("root")
    time.sleep(3)
    if run("shell", "id", "-u").strip() != "0":
        raise RuntimeError("Requires disposable debug emulator")


def reboot():
    path = "/proc/sys/kernel/random/boot_id"
    previous = run("shell", "cat", path).strip()
    run("reboot")
    for _ in range(60):
        time.sleep(4)
        try:
            if (run("shell", "getprop", "sys.boot_completed").strip() == "1"
                    and run("shell", "cat", path).strip() != previous):
                time.sleep(24)
                root()
                return
        except Exception:
            continue
    raise RuntimeError("Emulator boot timeout")


def settings(key, value=None):
    if value is None:
        return run("shell", "settings", "get", "global", key).strip()
    if value == "null":
        run("shell", "settings", "delete", "global", key)
    else:
        run("shell", "settings", "put", "global", key, value)


def exercise():
    if os.environ.get("DOSE_TEST_AVD") != "DoseV3" or run("emu", "avd", "name").splitlines()[0].strip() != "DoseV3":
        raise RuntimeError("Only DoseV3 may run clock tests")
    root()
    old = {k: settings(k) for k in ["auto_time", "auto_time_zone"]}
    tz = run("shell", "getprop", "persist.sys.timezone").strip()
    initial = epoch()
    start = time.monotonic()
    current = lambda: initial + round(time.monotonic() - start)
    if abs(initial - time.time()) > 120 or tz not in ("Asia/Kolkata", "Asia/Calcutta"):
        raise RuntimeError("Untrusted starting clock")
    ready, paused = (False, True, 1), (True, False, 0)
    start_app()
    if prefs().get("clockHold") and not confirm():
        raise RuntimeError("Prior hold could not be acknowledged")
    wait_state("initial reference", ready)
    try:
        for k in old:
            settings(k, "0")
        set_time(current() - 7200)
        wait_state("backward jump", paused)
        start_app()
        wait_state("process death", paused)
        tap("வழிகாட்டியைக் கேட்க")
        time.sleep(2)
        if not any("மாத்திரை" in n.get("content-desc", "") for n in nodes()):
            raise RuntimeError("Guide unavailable")
        print("PASS approved guide available during hold", flush=True)
        set_time(current())
        wait_state("same boot correction", paused)
        start_app()
        if not confirm():
            raise RuntimeError("Staff recovery failed")
        wait_state("staff recovery", ready)
        set_time(current() + 21600)
        wait_state("forward jump", paused)
        reboot()
        wait_state("reboot", paused)
        set_time(current())
        wait_state("post-reboot correction", paused)
        start_app()
        if not confirm():
            raise RuntimeError("Staff recovery after reboot failed")
        wait_state("authorized recovery", ready)
        zone("America/New_York")
        wait_state("timezone change", (False, False, 0))
    finally:
        try:
            root()
            zone(tz)
            set_time(current())
        finally:
            for k, v in old.items():
                settings(k, v)
        time.sleep(4)
        if (abs(epoch() - current()) > 6 or any(settings(k) != v for k, v in old.items())
                or run("shell", "getprop", "persist.sys.timezone").strip() != tz):
            raise RuntimeError("Clock restoration failed")
        print("PASS original epoch, timezone and automatic settings restored", flush=True)
    wait_state("zone restored", ready)
    for _ in range(2):
        run("shell", "am", "broadcast", "-a", "android.intent.action.TIME_SET")
    wait_state("repeated events", ready)


def zone_only():
    if os.environ.get("DOSE_TEST_AVD") != "DoseV3" or run("emu", "avd", "name").splitlines()[0].strip() != "DoseV3":
        raise RuntimeError("Only DoseV3 may run zone tests")
    original = run("shell", "getprop", "persist.sys.timezone").strip()
    automatic = settings("auto_time_zone")
    epoch_start = epoch()
    start = time.monotonic()
    wait_state("zone baseline", (False, True, 1))
    try:
        settings("auto_time_zone", "0")
        zone("America/New_York")
        wait_state("foreign zone", (False, False, 0))
    finally:
        try:
            zone(original)
        finally:
            settings("auto_time_zone", automatic)
        assert settings("auto_time_zone") == automatic
        assert abs((epoch() - epoch_start) - (time.monotonic() - start)) < 6
        print("PASS zone and settings restored, epoch checked")
    wait_state("return to original zone", (False, True, 1))
    for _ in range(2):
        run("shell", "am", "broadcast", "-a", "android.intent.action.TIME_SET")
    wait_state("repeated events", (False, True, 1))


def main():
    try:
        exercise()
    except Exception as error:
        # Never include an adb command, entered PIN or screen contents in test logs.
        import traceback
        print("Failed", type(error).__name__, [(f.name, f.lineno) for f in traceback.extract_tb(error.__traceback__)])
        raise SystemExit(1) from None


if __name__ == "__main__":
    main()

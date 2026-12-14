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
TZ = "Asia/Calcutta"


def prefs():
    xml = run("shell", "run-as", PKG, "cat", PREFS)
    values = dict(re.findall(r'<string name="([^"]+)">([^<]*)</string>', xml))
    values.update(re.findall(r'name="([^"]+)" value="([^"]*)"', xml))
    return values


def alarms():
    dump = run("shell", "dumpsys", "alarm")
    return sum(
        1
        for line in dump.splitlines()
        if PKG in line and line.lstrip().startswith(("RTC_", "ELAPSED"))
    )


def texts():
    return [n.get("text") for n in nodes() if n.get("text")]


def shift(minutes):
    try:
        run("root")
        time.sleep(2)
    except Exception:
        pass
    when = datetime.datetime.fromtimestamp(int(run("shell", "date", "+%s").strip()))
    when += datetime.timedelta(minutes=minutes)
    run("shell", "settings", "put", "global", "auto_time", "0")
    run("shell", "date", when.strftime("%m%d%H%M%Y.") + "00")
    time.sleep(2)
    return run("shell", "date").strip()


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
        elif not shown:
            # The patient home has icon controls only. The gear opens staff unlock.
            run("shell", "input", "tap", "622", "188")
        else:
            run("shell", "am", "start", "-n", PKG + "/.MainActivity")
        time.sleep(5)
    return any(t.startswith("Counter handoff") for t in texts())


def confirm():
    if not staff_screen():
        return False
    for _ in range(16):
        shown = texts()
        if "Confirm device time" in shown:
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


def wait_hold(fragment, tries=8):
    for _ in range(tries):
        hold, due, count = state()
        if fragment in hold:
            return hold, due, count
        time.sleep(3)
    raise AssertionError(f"expected {fragment!r}, got {state()}")


def main():
    hold, due, count = state()
    print("start", run("shell", "date").strip(), hold, due, count, flush=True)
    if hold:
        if not confirm():
            raise RuntimeError("A hold is present and the confirmation button was not found")
    hold, due, count = state()
    if hold or not due or count != 1:
        raise AssertionError(f"no baseline alarm: {state()}")

    print("clock", shift(360), flush=True)
    start_app()
    hold, due, count = wait_hold("Clock jumped")
    assert due == "" and count == 0, f"alarm survived the jump: {state()}"
    print("PASS forward jump held before the restart", flush=True)

    run("reboot")
    deadline = time.time() + 220
    while time.time() < deadline:
        try:
            if run("shell", "getprop", "sys.boot_completed").strip() == "1":
                break
        except Exception:
            pass
        time.sleep(4)
    time.sleep(25)
    start_app()
    hold, due, count = wait_hold("Clock changed earlier")
    assert due == "" and count == 0, f"alarm returned after reboot: {state()}"
    print("PASS reboot kept the hold and no alarm", flush=True)

    print("clock", shift(-360), flush=True)
    start_app()
    hold, due, count = wait_hold("Clock changed earlier")
    assert due == "" and count == 0, f"alarm returned while held: {state()}"
    print("PASS corrected time alone did not clear a post-reboot hold", flush=True)

    start_app()
    if not confirm():
        raise RuntimeError("Confirmation button not found after the restart")
    for _ in range(6):
        hold, due, count = state()
        if not hold and due and count == 1:
            break
        time.sleep(3)
    assert not hold and due and count == 1, f"confirmation failed: {state()}"
    print("PASS staff confirmation restored one alarm", flush=True)

    run("shell", "setprop", "persist.sys.timezone", "America/New_York")
    run("shell", "am", "broadcast", "-a", "android.intent.action.TIMEZONE_CHANGED")
    time.sleep(3)
    start_app()
    hold, due, count = state()
    assert due == "" and count == 0, f"alarm survived the zone change: {state()}"
    assert hold == "", "a zone change must not claim a clock fault"
    print("PASS zone change suspended the reminder without a clock hold", flush=True)

    run("shell", "setprop", "persist.sys.timezone", TZ)
    run("shell", "am", "broadcast", "-a", "android.intent.action.TIMEZONE_CHANGED")
    run("shell", "settings", "put", "global", "auto_time", "1")
    time.sleep(3)
    start_app()
    hold, due, count = state()
    assert due and count == 1 and not hold, f"zone restore failed: {state()}"
    print("PASS zone restore re-armed the reminder", flush=True)
    print("emulator clock", run("shell", "date").strip(), prefs().get("clockHold", "none"))


if __name__ == "__main__":
    main()

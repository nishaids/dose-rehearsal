"""Verify the clock and zone guard on the disposable DoseV3 emulator.

Set DOSE_TEST_AVD=DoseV3 first. The script changes only the emulator clock,
keeps a fictional plan, and restores the emulator time settings at the end.
"""

import re
import time
import datetime

from scripts.emulator_journey import ROOT, run, nodes, screenshot, tap, unlock_staff

PKG = "org.techphantoms.dose"
PREFS = "/data/data/%s/shared_prefs/device.xml" % PKG
TZ = "Asia/Calcutta"


def prefs():
    xml = run("shell", "run-as", PKG, "cat", PREFS)
    values = dict(re.findall(r'<string name="([^"]+)">([^<]*)</string>', xml))
    values.update(re.findall(r'name="([^"]+)" value="([^"]*)"', xml))
    return values


def texts():
    return [n.get("text") for n in nodes() if n.get("text")]


def find(prefix, scroll=True):
    for _ in range(18):
        if any(t.endswith("isn't responding") for t in texts()):
            dismiss_overlays()
            continue
        for row in texts():
            if row.startswith(prefix):
                return row
        if not scroll:
            break
        run("shell", "input", "swipe", "360", "1080", "360", "260", "260")
        time.sleep(0.5)
    raise RuntimeError("Missing " + prefix + ": " + str(texts()[:20]))


def root():
    try:
        run("root")
    except Exception:
        pass


def dismiss_overlays():
    for _ in range(6):
        if not any(t.endswith("isn't responding") for t in texts()):
            return
        tap("Wait")
        time.sleep(4)


def unlock():
    """The app may open on the staff PIN form instead of the patient view."""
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


def open_app():
    run("shell", "input", "keyevent", "KEYCODE_WAKEUP")
    run("shell", "wm", "dismiss-keyguard")
    run("shell", "am", "force-stop", PKG)
    run("shell", "am", "start", "-W", "-n", PKG + "/.MainActivity")
    time.sleep(4)
    for _ in range(3):
        dismiss_overlays()
        if any(t.startswith("Counter handoff") for t in texts()):
            return
        try:
            if "Pharmacist unlock" in texts():
                unlock()
            else:
                unlock_staff()
        except RuntimeError:
            time.sleep(2)
        time.sleep(2)
    dismiss_overlays()


def panel():
    find("Counter handoff")
    find("Approved clock")
    run("shell", "input", "swipe", "360", "1000", "360", "700", "300")
    time.sleep(0.6)
    return find("Approved clock")


def alarms():
    dump = run("shell", "dumpsys", "alarm")
    return sum(
        1
        for line in dump.splitlines()
        if PKG in line and line.lstrip().startswith(("RTC_", "ELAPSED"))
    )


def device_now():
    stamp = run("shell", "date", "+%s").strip()
    return datetime.datetime.fromtimestamp(int(stamp))


def set_clock(minutes):
    """Shift the device clock relative to its own time, never to the host clock."""
    when = device_now() + datetime.timedelta(minutes=minutes)
    run("shell", "settings", "put", "global", "auto_time", "0")
    run("shell", "date", when.strftime("%m%d%H%M%Y.") + "00")
    time.sleep(2)
    return run("shell", "date").strip()


def confirm_clock():
    for _ in range(5):
        if "Confirm device time" in texts():
            break
        run("shell", "input", "swipe", "360", "1000", "360", "700", "300")
        time.sleep(0.5)
    tap("Confirm device time")
    time.sleep(3)


def wait(predicate, what, tries=8):
    for _ in range(tries):
        if predicate():
            return True
        time.sleep(2)
    raise AssertionError(what + "; prefs " + str(prefs()))


def hold():
    return prefs().get("clockHold", "")


def due():
    return prefs().get("due", "")


def armed():
    return due() not in ("", "0") and alarms() == 1


def enable_chime():
    if prefs().get("remind") == "true":
        return
    run("shell", "pm", "grant", PKG, "android.permission.POST_NOTIFICATIONS")
    time.sleep(1)
    for _ in range(5):
        if "Enable private chime" in texts():
            break
        run("shell", "input", "swipe", "360", "1000", "360", "650", "300")
        time.sleep(0.6)
    tap("Enable private chime")
    time.sleep(2)


def main():
    root()
    time.sleep(2)
    original = datetime.datetime.now()
    zone = run("shell", "getprop", "persist.sys.timezone").strip()
    print("emulator start", run("shell", "date").strip(), zone, flush=True)
    try:
        open_app()
        row = panel()
        if hold():
            confirm_clock()
            open_app()
            row = panel()
        if not armed() or prefs().get("remind") != "true":
            enable_chime()
            open_app()
            row = panel()
        wait(armed, "no baseline alarm")
        print("PASS baseline alarm scheduled, due", due(), flush=True)

        print("clock moved", set_clock(-120), flush=True)
        open_app()
        row = panel()
        wait(lambda: "moved backwards" in hold(), "backward move was not held")
        assert "moved backwards" in " ".join(texts()), "message not on screen: " + row
        assert due() == "" and alarms() == 0, "alarm survived a backward move"
        screenshot("clock-backward")
        print("PASS backward clock held, alarm cancelled, message visible", flush=True)

        print("clock restored", set_clock(120), flush=True)
        open_app()
        panel()
        wait(lambda: hold() == "" and armed(), "hold did not clear after correction")
        print("PASS staff-corrected time cleared the hold and armed one alarm", flush=True)

        print("clock moved", set_clock(360), flush=True)
        open_app()
        panel()
        wait(lambda: "Clock jumped" in hold(), "forward jump was not held")
        assert "Clock jumped" in " ".join(texts()), "jump message not on screen"
        assert due() == "" and alarms() == 0, "alarm survived a forward jump"
        screenshot("clock-forward")
        print("PASS forward jump held, alarm cancelled", flush=True)

        run("shell", "am", "force-stop", PKG)
        time.sleep(2)
        open_app()
        panel()
        wait(lambda: "Clock jumped" in hold(), "hold lost after process death")
        assert due() == "" and alarms() == 0, "alarm returned after process death"
        print("PASS process death kept the hold and no alarm", flush=True)

        run("reboot")
        deadline = time.time() + 200
        while time.time() < deadline:
            try:
                if run("shell", "getprop", "sys.boot_completed").strip() == "1":
                    break
            except Exception:
                pass
            time.sleep(3)
        time.sleep(10)
        root()
        time.sleep(2)
        open_app()
        panel()
        wait(lambda: "Clock changed earlier" in hold(), "reboot cleared the hold")
        assert due() == "" and alarms() == 0, "alarm reappeared after reboot"
        screenshot("clock-reboot")
        print("PASS reboot kept the hold and no alarm", flush=True)

        set_clock(-360)
        run("shell", "settings", "put", "global", "auto_time", "1")
        time.sleep(2)
        open_app()
        panel()
        wait(lambda: "Clock changed earlier" in hold(), "reboot lost the hold")
        assert due() == "" and alarms() == 0, "alarm returned after the reboot"
        confirm_clock()
        wait(lambda: hold() == "" and armed(), "staff confirmation did not restore reminders")
        screenshot("clock-confirm")
        print(
            "PASS reboot kept the hold and staff confirmation restored one alarm",
            flush=True,
        )

        run("shell", "setprop", "persist.sys.timezone", "America/New_York")
        run("shell", "am", "broadcast", "-a", "android.intent.action.TIMEZONE_CHANGED")
        time.sleep(3)
        open_app()
        panel()
        wait(lambda: due() == "" and alarms() == 0, "alarm survived a zone change")
        assert hold() == "", "a zone change must not claim a clock fault"
        screenshot("clock-zone")
        print("PASS zone change suspended the reminder without a clock hold", flush=True)
    finally:
        run("shell", "setprop", "persist.sys.timezone", TZ)
        run("shell", "am", "broadcast", "-a", "android.intent.action.TIMEZONE_CHANGED")
        root()
        run("shell", "settings", "put", "global", "auto_time", "1")
        time.sleep(2)
        print("emulator clock restored", run("shell", "date").strip(), flush=True)


if __name__ == "__main__":
    main()

"""In-person staff and alarm check following emulator_journey on the disposable Dose AVD."""

from scripts.emulator_journey import ROOT, run, tap, nodes, screenshot
import time


def visible():
    return [n.get("text") for n in nodes() if n.get("text")]


def swipe():
    run("shell", "input", "swipe", "365", "1000", "365", "375", "450")


if __name__ == "__main__":
    if run("emu", "avd", "name").splitlines()[0].strip() != "Dose":
        raise SystemExit("Only the disposable Dose emulator is supported")
    pkg = "org.techphantoms.dose"
    tap("பணியாளர்")
    tap("android.widget.EditText")
    run(
        "shell", "input", "text", (ROOT / ".private/device-pin.txt").read_text().strip()
    )
    run("shell", "input", "keyevent", "4")
    tap("Unlock")
    first = visible()
    assert any("Installed revision 1" in x for x in first), first
    print("Revision 1 stored after force-stop and airplane mode", flush=True)
    screenshot("android-staff")
    for _ in range(3):
        if "Enable private chime" in visible():
            break
        swipe()
    tap("Enable private chime")
    if "Allow" in visible():
        tap("Allow")
    for _ in range(3):
        if "Test chime" in visible():
            break
        swipe()
    previously_disabled = run("shell", "locksettings", "get-disabled").strip() == "true"
    if previously_disabled:
        run("shell", "locksettings", "set-disabled", "false")
    tap("Test chime")
    run("shell", "input", "keyevent", "KEYCODE_SLEEP")
    try:
        time.sleep(3)
        for _ in range(50):
            screen = run("shell", "dumpsys", "power")
            window = run("shell", "dumpsys", "window", "policy")
            locked = "mWakefulness=Asleep" in screen and (
                "showing=true" in window or "isStatusBarKeyguard=true" in window
            )
            posted = any(
                "NotificationRecord(" in line and "pkg=" + pkg in line
                for line in run("shell", "dumpsys", "notification").splitlines()
            )
            if posted:
                print(
                    "Test notification posted. Asleep:",
                    "mWakefulness=Asleep" in screen,
                    "keyguard confirmed:",
                    locked,
                    flush=True,
                )
                if not locked:
                    print(
                        [
                            l.strip()
                            for l in window.splitlines()
                            if "showing" in l.lower() or "keyguard" in l.lower()
                        ][:12],
                        flush=True,
                    )
                break
            time.sleep(2)
        else:
            raise RuntimeError("No test notification while screen off")
    finally:
        run("shell", "input", "keyevent", "KEYCODE_WAKEUP")
        time.sleep(1)
        run("shell", "wm", "dismiss-keyguard")
        if previously_disabled:
            run("shell", "locksettings", "set-disabled", "true")
        time.sleep(1)
    print(
        [v for v in visible() if "Notifications" in v or "Approved clock" in v],
        flush=True,
    )
    for _ in range(5):
        swipe()
        items = visible()
        if any("extra_old_pack" in v for v in items):
            break
    assert any("First" in v and "extra_old_pack" in v for v in items), items
    assert any("Retry" in v and "Matched" in v for v in items), items
    print("Staff view verified first extra_old_pack and matched retry", flush=True)
    screenshot("android-results")
    for _ in range(20):
        notification = run("shell", "dumpsys", "notification")
        if any(
            "NotificationRecord(" in line and "pkg=" + pkg in line
            for line in notification.splitlines()
        ):
            print(
                "Emulator posted a notification after the private test chime request",
                flush=True,
            )
            break
        time.sleep(3)
    else:
        raise RuntimeError("Notification delivery unverified")

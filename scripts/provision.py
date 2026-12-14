"""Run at build time on the issuing workstation, independent of imported bundles."""

from server import store as s

s.setup()
out = s.ROOT / "apps/android/app/src/main/res/raw"
out.mkdir(parents=True, exist_ok=True)
(out / "issuer.der").write_bytes(s.public())
# No staff PIN is generated or shipped. Each phone enrolls its own PIN at handoff.
for stale in ("unlock.txt",):
    (out / stale).unlink(missing_ok=True)
# Local emulator automation enrols this disposable PIN. It is never compiled into the APK.
import secrets

pin = s.HOME / "device-pin.txt"
if not pin.exists():
    pin.write_text(str(secrets.randbelow(90000000) + 10000000))

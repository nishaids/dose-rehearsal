"""Run at build time on the issuing workstation, independent of imported bundles."""

from server import store as s
import hashlib, secrets

s.setup()
out = s.ROOT / "apps/android/app/src/main/res/raw"
out.mkdir(parents=True, exist_ok=True)
(out / "issuer.der").write_bytes(s.public())
pin = s.HOME / "device-pin.txt"
if not pin.exists():
    pin.write_text(str(secrets.randbelow(90000000) + 10000000))
(out / "unlock.txt").write_text(
    hashlib.sha256(pin.read_text().strip().encode()).hexdigest()
)

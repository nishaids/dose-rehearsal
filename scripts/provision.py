"""Run at build time on the issuing workstation, independent of imported bundles."""

from backend.api import store as s
import hashlib, secrets

s.setup()
out = s.ROOT / "frontend/android/src/trust.generated.ts"
out.parent.mkdir(parents=True, exist_ok=True)
pin = s.HOME / "device-pin.txt"
if not pin.exists():
    pin.write_text(str(secrets.randbelow(90000000) + 10000000))
issuer = __import__("base64").b64encode(s.public()).decode("ascii")
unlock = hashlib.sha256(pin.read_text().strip().encode()).hexdigest()
out.write_text(
    "// Generated locally by scripts.provision; do not commit.\n"
    f"export const issuerDerBase64 = {issuer!r};\n"
    f"export const unlockSha256 = {unlock!r};\n",
    encoding="utf-8",
)

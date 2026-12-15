"""Run at build time on the issuing workstation, independent of imported bundles."""

from backend.api import store as s

s.setup()
out = s.ROOT / "frontend/android/src/trust.generated.ts"
out.parent.mkdir(parents=True, exist_ok=True)
issuer = __import__("base64").b64encode(s.public()).decode("ascii")
out.write_text(
    "// Generated locally by scripts.provision; do not commit.\n"
    f"export const issuerDerBase64 = {issuer!r};\n",
    encoding="utf-8",
)

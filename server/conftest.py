"""Keep collection-time FastAPI setup and schema changes away from the live clinic."""

import os
from tempfile import TemporaryDirectory

_sandbox = TemporaryDirectory(prefix="dose-pytest-")
os.environ["DOSE_DATA"] = _sandbox.name
for key in list(os.environ):
    if key.startswith(("ADAPTION_", "ELEVENLABS_", "GEMINI_")) or key.endswith(
        "_ZERO_CASH"
    ):
        os.environ.pop(key)

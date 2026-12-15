"""Derive licence metadata from the exact npm and Python installs."""

from importlib.metadata import distribution
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
lines = [
    "# Installed dependency inventory",
    "",
    "Exact Python and JavaScript locks accompany this inventory. Group purposes, cost boundaries, Android coordinates and alternatives are in the runbook. Metadata is supplied by each distributor. Review the bundled licence texts before redistribution.",
    "",
    "| Component | Version | Declared licence |",
    "|---|---|---|",
]
for line in (root / "requirements.lock").read_text().splitlines():
    name, ver = line.split("==")
    m = distribution(name).metadata
    lic = (
        m.get("License-Expression")
        or m.get("License")
        or next(
            (
                x.split("::")[-1]
                for x in m.get_all("Classifier", [])
                if x.startswith("License ::") and x.count("::") > 1
            ),
            "Check distribution",
        )
    )
    lines.append(f"| {name} | {ver} | {lic.splitlines()[0][:86]} |")
for app in ("web", "android"):
    lock = json.loads((root / f"frontend/{app}/package-lock.json").read_bytes())
    for name, meta in lock["packages"].items():
        if name and (root / f"frontend/{app}" / name).exists():
            lines.append(
                f"| {name.replace('node_modules/', '')} ({app}) | {meta['version']} | {meta.get('license', 'Check package')} |"
            )
(root / "docs/dependencies.md").write_text("\n".join(lines) + "\n", encoding="utf8")

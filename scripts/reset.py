"""Reset only the seeded draft, preserving the signing identity, issued plans and audit trail."""

from backend.api import store as s
from backend.api.domain import Draft
import json

s.setup()
with s.db(True) as c:
    d = Draft(
        doctor="Pack B, evening after food.",
        pharmacist="Stop old pack. Use new pack.",
        pack="new",
        time="evening",
        food="after",
        script=json.loads((s.FIX / "scripts.json").read_bytes())["guide"],
        audio=s.blob((s.FIX / "guide.wav").read_bytes()),
    )
    c.execute(
        "update cases set draft=?,version=version+1,review=NULL where id=? and clinic='counter'",
        (d.model_dump_json(), s.CASE),
    )
    c.execute("delete from prompts where case_id=?", (s.CASE,))
    s.audit(c, s.CASE, "local operator", "reset synthetic draft", {})
print(
    "Meena's draft is ready for the next walkthrough. Issued revision numbers continue in sequence."
)

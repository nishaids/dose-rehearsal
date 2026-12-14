import hashlib, json, os, secrets, sqlite3, time, uuid
from pathlib import Path
from contextlib import contextmanager
from .domain import Draft
from . import patients, issuer

ROOT = Path(__file__).resolve().parents[1]
FIX = ROOT / "fixtures/synthetic"
HOME = Path(os.getenv("DOSE_DATA", ROOT / ".private"))
CASE = "f18457a2-89b9-48bf-b95b-af661b258810"


def sha(b):
    return hashlib.sha256(b).hexdigest()


def canon(o):
    return json.dumps(
        o, sort_keys=True, separators=(",", ":"), ensure_ascii=False
    ).encode()


def blob(b):
    name = sha(b)
    p = HOME / "media" / name
    if not p.exists():
        tmp = p.with_suffix("." + uuid.uuid4().hex)
        tmp.write_bytes(b)
        os.replace(tmp, p)
    return name


def key():
    with db() as c:
        return issuer.verify(c, HOME)


def public():
    return issuer.public(key())


def passwd(p, s):
    return hashlib.scrypt(p.encode(), salt=bytes.fromhex(s), n=16384, r=8, p=1).hex()


@contextmanager
def db(write=False):
    c = sqlite3.connect(HOME / "clinic.db", timeout=10)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON")
    try:
        if write:
            c.execute("BEGIN IMMEDIATE")
        yield c
        c.commit()
    finally:
        c.close()


def setup(initial_issuer=None):
    HOME.mkdir(parents=True, exist_ok=True)
    (HOME / "media").mkdir(exist_ok=True)
    with db(True) as c:
        version = c.execute("PRAGMA user_version").fetchone()[0]
        if version not in (0, 2, 3, 4, 5, 6, 7):
            raise RuntimeError("Unsupported clinic version. Use a verified backup.")
        if version and not (HOME / "issuer.pem").is_file():
            raise RuntimeError("Existing clinic requires the original issuer")
        if initial_issuer is not None and version:
            raise RuntimeError("Seeding is only for a new fixture")
        if version == 0:
            c.executescript((ROOT / "server/001.sql").read_text())
        if version < 3:
            c.executescript((ROOT / "server/002.sql").read_text())
        if version < 4:
            c.executescript((ROOT / "server/003.sql").read_text())
        if version < 5:
            c.executescript((ROOT / "server/004.sql").read_text())
        c.execute("BEGIN IMMEDIATE") if not c.in_transaction else None
        from .professionals import bootstrap

        from .identity import migrate
        migrate(c, HOME)
        issuer.migrate(c, HOME, version == 0, initial_issuer)
        c.execute("CREATE INDEX IF NOT EXISTS jobs_clinic_time ON jobs(clinic, created DESC)")
        # Only the known v2/v3 seeded fixture has a recoverable demo identity.
        if version in (2, 3) and c.execute(
            "SELECT 1 FROM cases WHERE id=? AND clinic='counter' AND patient_id IS NULL",
            (CASE,),
        ).fetchone():
            c.execute("UPDATE cases SET patient_id=? WHERE id=?",
                      (patients.ensure(c, "counter", *patients.DEMO), CASE))
        if c.execute("select count(*) from users").fetchone()[0]:
            bootstrap(c)
            return
        credentials = {}
        for name, role, clinic in [
            ("pharmacist", "staff", "counter"),
            ("presenter", "presenter", "counter"),
            ("second", "staff", "annex"),
        ]:
            password = secrets.token_urlsafe(12)
            salt = secrets.token_hex(16)
            c.execute(
                "insert into users values(?,?,?,?,?)",
                (name, role, clinic, salt, passwd(password, salt)),
            )
            credentials[name] = password
        (HOME / "demo-logins.json").write_bytes(canon(credentials))
        bootstrap(c)
        d = Draft(
            doctor="Pack B, evening after food.",
            pharmacist="Stop old pack. Use new pack.",
            pack="new",
            time="evening",
            food="after",
            script=json.loads((FIX / "scripts.json").read_bytes())["guide"],
            audio=blob((FIX / "guide.wav").read_bytes()),
        )
        for cid, clinic in [(CASE, "counter"), (str(uuid.uuid4()), "annex")]:
            c.execute(
                "insert into cases(id,clinic,version,draft,review,created,patient_id) values(?,?,1,?,NULL,?,?)",
                (
                    cid,
                    clinic,
                    d.model_dump_json(),
                    time.time(),
                    patients.ensure(c, clinic, *patients.DEMO),
                ),
            )


def audit(c, cid, actor, event, data):
    c.execute(
        "insert into audit(case_id,actor,event,data,at) values(?,?,?,?,?)",
        (cid, actor, event, json.dumps(data), time.time()),
    )

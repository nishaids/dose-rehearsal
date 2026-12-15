"""Windows loopback launcher with opt-in restart limited to the recorded instance."""

import ctypes as c, json, os, socket, struct, sys, time
from pathlib import Path
from dotenv import load_dotenv
import uvicorn
from backend.api import store as s

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def owner():
    f = c.windll.iphlpapi.GetExtendedTcpTable
    n = c.c_ulong(0)
    f(None, c.byref(n), False, 2, 3, 0)
    buf = c.create_string_buffer(n.value)
    if f(buf, c.byref(n), False, 2, 3, 0) != 0:
        raise SystemExit("Could not verify listener")
    for i in range(struct.unpack_from("I", buf)[0]):
        st, addr, port, _, _, pid = struct.unpack_from("IIIIII", buf, 4 + 24 * i)
        if socket.ntohs(port & 65535) == 8766 and addr in (0, 0x0100007F):
            return pid


def created(handle):
    times = [c.c_ulonglong() for _ in range(4)]
    if not c.windll.kernel32.GetProcessTimes(
        c.c_void_p(handle), *(c.byref(t) for t in times)
    ):
        raise SystemExit("Cannot verify process creation time")
    return times[0].value


def main():
    import _winapi

    pid = owner()
    path = s.HOME / "workstation-instance.json"
    if pid:
        if "--restart" not in sys.argv or not path.exists():
            raise SystemExit(
                "Port 8766 is already in use. Leave the current listener running."
            )
        instance = json.loads(path.read_bytes())
        if pid != instance["pid"]:
            raise SystemExit("Listener is not this workstation")
        handle = _winapi.OpenProcess(0x1000 | 0x1, False, pid)
        try:
            if created(handle) != instance["created"] or owner() != pid:
                raise SystemExit("Listener changed")
            with s.db() as db:
                if db.execute(
                    "SELECT 1 FROM jobs WHERE status in ('queued','running')"
                ).fetchone():
                    raise SystemExit("Wait for active jobs before restarting")
            _winapi.TerminateProcess(handle, 0)
        finally:
            _winapi.CloseHandle(handle)
        for _ in range(40):
            if not owner():
                break
            time.sleep(0.1)
        else:
            raise SystemExit("Listener did not stop")
    s.setup()
    host = os.getenv("DOSE_API_HOST", "127.0.0.1")
    with socket.socket() as listener:
        listener.bind((host, 8766))
        path.write_bytes(s.canon({"pid": os.getpid(), "created": created(-1)}))
        uvicorn.Server(
            uvicorn.Config(
                "backend.api.app:app", host=host, port=8766, access_log=False
            )
        ).run(sockets=[listener])


if __name__ == "__main__":
    main()

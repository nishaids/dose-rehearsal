"""Cut original workstation and phone captures into a short local walkthrough."""

from pathlib import Path
import subprocess, json
from backend.api import voice, store as s

clips = voice.approved()
if voice.engineering():
    raise SystemExit("Do not publish engineering sound")
credit = "AUDIO REVIEW PENDING" if not clips else "REVIEWED TAMIL AUDIO"

root = Path(__file__).resolve().parents[1]
out = root / "artifacts"
release = out / "sarah-release.json"
if not clips and release.exists():
    hashes = json.loads(release.read_bytes())["clips"]
    clips = {n: voice.preview_file(n) for n in ("pack", "change", "guide")}
    assert all(
        path and s.sha(path.read_bytes()) == hashes[n] for n, path in clips.items()
    )
    credit = "AUDIO BY ELEVENLABS    /    SARAH"
work = root / ".cache/film"
work.mkdir(parents=True, exist_ok=True)
shots = [
    ("story-start", 4, "Which pack will Meena take tonight?"),
    ("counter-draft", 4, "The missing quantity blocks approval."),
    ("story-clarified", 4, "The prescriber clarifies one whole tablet."),
    ("counter-issued", 3, "A test review produces a signed revision."),
    ("rehearsal-packs", 5, "Meena chooses both packs."),
    ("rehearsal-explanation", 7, "The pharmacist explains which pack changed."),
    ("rehearsal-corrected", 5, "On the second try, Meena finds the circle."),
    ("story-end", 4, "The same evening guide is ready at home."),
    (
        "sarah-airplane"
        if (out / "sarah-airplane.png").exists()
        else "android-offline-guide",
        7,
        "Android emulator · offline replay · pharmacist review pending",
    ),
]


def ff(args):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *args], cwd=work, check=True)


for i, (name, seconds, title) in enumerate(shots):
    (work / "title.txt").write_text(title, encoding="utf8")
    video = "scale=1120:574:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:36:color=0x092c2a,setsar=1,"
    video += "drawtext=fontfile='C\\:/Windows/Fonts/georgia.ttf':textfile=title.txt:fontcolor=0xfff6da:fontsize=33:x=(w-tw)/2:y=637,"
    video += (
        "drawtext=fontfile='C\\:/Windows/Fonts/segoeui.ttf':text='TECH PHANTOMS    /    FICTIONAL DEMO    /    "
        + credit
        + "':fontcolor=0xf9b777:fontsize=13:x=(w-tw)/2:y=690,"
    )
    video += f"fade=t=in:d=0.32:color=0x092c2a,fade=t=out:st={seconds - 0.3}:d=0.3:color=0x092c2a"
    ff(
        [
            "-loop",
            "1",
            "-framerate",
            "24",
            "-i",
            str(out / (name + ".png")),
            "-vf",
            video,
            "-t",
            str(seconds),
            "-an",
            "-pix_fmt",
            "yuv420p",
            "-c:v",
            "libx264",
            "-threads",
            "3",
            "-preset",
            "veryfast",
            "-crf",
            "18",
            f"{i}.mp4",
        ]
    )
(work / "shots.txt").write_text("".join(f"file '{i}.mp4'\n" for i in range(len(shots))))
if not clips:
    ff(
        [
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            "shots.txt",
            "-an",
            "-c:v",
            "copy",
            "-movflags",
            "+faststart",
            str(out / "Dose-Rehearsal.mp4"),
        ]
    )
    raise SystemExit(0)
ff(
    [
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        "shots.txt",
        *[a for stem in ("pack", "change", "guide") for a in ("-i", str(clips[stem]))],
        "-filter_complex",
        "[1:a]adelay=15500:all=1[a];[2:a]adelay=20200:all=1[b];[3:a]adelay=32300:all=1[c];[a][b][c]amix=inputs=3:normalize=0,apad[m]",
        "-map",
        "0:v",
        "-map",
        "[m]",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-shortest",
        "-movflags",
        "+faststart",
        str(out / "Dose-Rehearsal.mp4"),
    ]
)

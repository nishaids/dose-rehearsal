"""Build offline synthetic Tamil audio fixtures. No human approval implied."""

import ctypes as c, wave, json
from pathlib import Path
import espeakng_loader as loader

dest = Path("fixtures/synthetic")
scripts = {
    "guide": "வட்டம் உள்ள புதிய பையைப் பாருங்கள். மாலையில் உணவுக்குப் பிறகு ஒரு மாத்திரை. கோடுகள் உள்ள பழைய பையைப் பயன்படுத்த வேண்டாம்.",
    "pack": "எந்தப் பையைத் தேர்ந்தெடுப்பீர்கள்?",
    "amount": "எத்தனை மாத்திரைகள்?",
    "time": "எந்த நேரத்தில்?",
    "change": "வட்டம் உள்ள புதிய பையை மட்டும் தேர்ந்தெடுங்கள். இரண்டு கோடுகள் உள்ள பழைய பை வேண்டாம்.",
    "help": "என்ன உதவி வேண்டும்? தெரியவில்லை, பழைய திட்டம், பை இல்லை, வாங்க முடியவில்லை, அல்லது பணியாளரை அழைக்கவும்.",
    "reminder": "உங்கள் வழிகாட்டியைக் கேளுங்கள்.",
    "success": "சரி. மீண்டும் கேட்கலாம்.",
}


def generate():
    lib = c.CDLL(str(loader.get_library_path()))
    rate = lib.espeak_Initialize(
        2, 0, str(Path(loader.get_data_path()).parent).encode(), 0
    )
    assert rate > 0 and lib.espeak_SetVoiceByName(b"ta") == 0
    buffers = []

    @c.CFUNCTYPE(c.c_int, c.POINTER(c.c_short), c.c_int, c.c_void_p)
    def cb(samples, n, events):
        if samples and n:
            buffers.append(c.string_at(samples, n * 2))
        return 0

    lib.espeak_SetSynthCallback(cb)
    lib.espeak_SetParameter(1, 138, 0)
    for name, text in scripts.items():
        buffers.clear()
        data = text.encode() + b"\0"
        assert lib.espeak_Synth(data, len(data), 0, 1, 0, 1, None, None) == 0
        lib.espeak_Synchronize()
        assert buffers
        with wave.open(str(dest / (name + ".wav")), "wb") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(rate)
            f.writeframes(b"".join(buffers))
    (dest / "scripts.json").write_text(
        json.dumps(scripts, ensure_ascii=False, indent=2), encoding="utf-8"
    )


if __name__ == "__main__":
    generate()

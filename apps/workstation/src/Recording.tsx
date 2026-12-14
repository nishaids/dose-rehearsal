import { useEffect, useRef, useState } from "react";
export default function Recording({
  accept,
}: {
  accept: (b: Blob) => Promise<void>;
}) {
  const [on, set] = useState(false),
    [msg, note] = useState(""),
    end = useRef<(() => Promise<void>) | null>(null);
  useEffect(
    () => () => {
      if (end.current) void end.current();
    },
    [],
  );
  async function start() {
    let stream: MediaStream | undefined, ctx: AudioContext | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream),
        capture = ctx.createScriptProcessor(4096, 1, 1),
        buf: Float32Array[] = [];
      source.connect(capture);
      capture.connect(ctx.destination);
      capture.onaudioprocess = (e) =>
        buf.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      const rate = ctx.sampleRate;
      set(true);
      note("");
      const timer = setTimeout(() => void end.current?.(), 60000);
      end.current = async () => {
        if (!end.current) return;
        end.current = null;
        clearTimeout(timer);
        capture.disconnect();
        source.disconnect();
        stream!.getTracks().forEach((t) => t.stop());
        await ctx!.close();
        set(false);
        const n = buf.reduce((s, a) => s + a.length, 0),
          data = new ArrayBuffer(44 + n * 2),
          v = new DataView(data);
        const ascii = (at: number, s: string) =>
          [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
        ascii(0, "RIFF");
        v.setUint32(4, 36 + n * 2, true);
        ascii(8, "WAVEfmt ");
        v.setUint32(16, 16, true);
        v.setUint16(20, 1, true);
        v.setUint16(22, 1, true);
        v.setUint32(24, rate, true);
        v.setUint32(28, rate * 2, true);
        v.setUint16(32, 2, true);
        v.setUint16(34, 16, true);
        ascii(36, "data");
        v.setUint32(40, n * 2, true);
        let i = 44;
        for (const a of buf)
          for (const x of a) {
            v.setInt16(i, Math.max(-1, Math.min(1, x)) * 32767, true);
            i += 2;
          }
        try {
          await accept(new Blob([data], { type: "audio/wav" }));
        } catch {
          note("Could not save recording. Check the draft version.");
        }
      };
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      await ctx?.close();
      note("Microphone unavailable. Import a consented WAV file.");
    }
  }
  return (
    <>
      <button onClick={() => (on ? void end.current?.() : void start())}>
        {on ? "Finish recording" : "I consent · record audio"}
      </button>{" "}
      {msg}
    </>
  );
}

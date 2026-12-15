import { release } from "./case.json";
let current: HTMLAudioElement | undefined;
export function playOnly(el: HTMLAudioElement) {
  current?.pause();
  current = el;
  return el.play();
}
// Keep the public story pinned to the exact approved release, independent of staff edits.
export function useVoice() {
  const clips: Record<string, string> = release.clips;
  return {
    status: "fictional",
    url: (name: string) =>
      clips[name] ? "/tamil-preview/" + name + "?v=" + clips[name] : "",
  };
}
export async function releaseAudio(lines: Record<string, string>) {
  const { unzipSync } = await import("fflate");
  const sha = async (data: ArrayBuffer) =>
    Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
      (x) => x.toString(16).padStart(2, "0"),
    ).join("");
  const words = JSON.stringify(lines, Object.keys(lines).sort());
  if ((await sha(new TextEncoder().encode(words).buffer)) !== release.script)
    throw Error("Tamil wording has changed. Review new recordings.");
  const data = await (await fetch("/Meena-r4.dose")).arrayBuffer();
  if ((await sha(data)) !== release.bundleSha256)
    throw Error("Bundle mismatch. No audio imported.");
  const clips = unzipSync(new Uint8Array(data));
  return Object.keys(lines).map((name) => ({
    name,
    clip: new Blob(
      [new Uint8Array(clips[name === "guide" ? "guide.audio" : name + ".wav"])],
      { type: "audio/wav" },
    ),
  }));
}

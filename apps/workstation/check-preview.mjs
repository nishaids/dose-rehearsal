import fs from "node:fs";
import { chromium } from "playwright";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:8766";
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: [
    "--mute-audio",
    "--autoplay-policy=no-user-gesture-required",
    "--disable-gpu",
  ],
});
try {
  const page = await browser.newPage();
  await page.goto(base + "/tamil-preview");
  const previews = page.locator("audio");
  const clips = {};
  assert((await previews.count()) >= 2);
  for (const audio of await previews.all()) {
    const src = await audio.getAttribute("src");
    const key = src.split("/").pop().split("?")[0];
    const meta = JSON.parse(
      fs.readFileSync(".private/voice-review/" + key + ".json"),
    );
    const response = await page.request.get(base + src);
    assert(response.ok());
    assert.equal(
      createHash("sha256")
        .update(await response.body())
        .digest("hex"),
      meta.audio,
    );
    const played = await audio.evaluate(async (a) => {
      a.muted = true;
      a.playbackRate = 4;
      const complete = new Promise((resolve, reject) => {
        a.onended = () => resolve(a.duration);
        a.onerror = () => reject(Error("Playback failed"));
        setTimeout(() => reject(Error("Media timeout")), 15000);
      });
      await a.play();
      return complete;
    });
    clips[key] = { ...meta, browserPlaybackSeconds: played };
  }
  assert(
    clips.A.scriptHash === clips.B.scriptHash &&
      clips.A.voice !== clips.B.voice,
  );
  fs.writeFileSync(
    "artifacts/tamil-preview.json",
    JSON.stringify(clips, null, 2),
  );
  console.log(Object.keys(clips), "passed");
} finally {
  await browser.close();
}

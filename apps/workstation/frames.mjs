import { chromium } from "playwright";

import { fileURLToPath } from "node:url";
import fs from "node:fs";
process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const browser = await chromium.launch({
  channel: "msedge",
  args: [
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
    "--mute-audio",
  ],
});
try {
  for (const [width, height, s] of [
    [1440, 900, ""],
    [390, 844, "-sm"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on("pageerror", (e) => console.log(e.message));
    page.on("response", (r) => {
      if (!r.ok()) console.log(r.url(), r.status());
    });
    await page.goto("http://127.0.0.1:8766/");
    await page.waitForSelector("canvas[data-ready]", { timeout: 14000 });
    await page.evaluate(() => document.fonts.ready);
    for (const [name, id] of [
      ["start", "home"],
      ["end", "guide"],
      ["practice", "rehearsal"],
      ["review", "notes"],
    ]) {
      await page.evaluate(
        (id) => document.getElementById(id).scrollIntoView(),
        id,
      );
      await page.waitForTimeout(650);
      const file = "artifacts/story-" + name + s + ".png";
      await page.screenshot({ path: file });
      if (id === "home" || id === "guide") {
        const data = await page.evaluate(async () => {
          const c = document.querySelector("canvas");
          dispatchEvent(new Event("scroll"));
          return new Promise((r) =>
            requestAnimationFrame(() => r(c.toDataURL("image/webp", 0.95))),
          );
        });
        const bytes = Buffer.from(data.split(",")[1], "base64");
        console.log(name, s, bytes.length);
        if (bytes.length > 6000)
          fs.writeFileSync(
            "apps/workstation/public/world/" + name + s + ".webp",
            bytes,
          );
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}

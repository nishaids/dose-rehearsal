import { chromium } from "playwright";

import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { build } from "esbuild";
process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const browser = await chromium.launch({
  channel: "msedge",
  args: [
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
    "--mute-audio",
  ],
});
// Render the same Three.js models from a fixed catalogue angle. A production
// page supplies the actual word-free guide, fonts and controls for the screen.
async function renderProps() {
  const { outputFiles } = await build({
    stdin: {
      contents: `
 import * as T from "three"
 import {carton,studioLights} from "./src/Scene"
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-.89,.89,1.30,-1.30,.01,50)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(356,520,false)
 studioLights(scene)
 camera.position.set(0,3.1,13);camera.lookAt(0,1.17,0)
 window.catalogue={}
 for(const id of ['old','new']){
   const box=carton(id==='old')
   box.rotation.y=id==='old'?.39:-.39
   scene.add(box)
   renderer.render(scene,camera)
   window.catalogue[id]=renderer.domElement.toDataURL('image/webp',.97)
   scene.remove(box)
 }
 renderer.dispose()
 `,
      resolveDir: process.cwd() + "/apps/workstation",
    },
    bundle: true,
    write: false,
    minify: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 860 },
    reducedMotion: "reduce",
    deviceScaleFactor: 2,
  });
  await page.addScriptTag({ content: outputFiles[0].text });
  const photos = await page.evaluate(() => window.catalogue);
  const folder = "apps/workstation/public/world/";
  for (const [id, url] of Object.entries(photos)) {
    const file = folder + id + ".webp";
    fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
    await page.route("**/world/" + id + ".webp", (route) =>
      route.fulfill({ path: file }),
    );
  }
  await page.goto("http://127.0.0.1:8766/#rehearsal");
  await page
    .getByRole("button", { name: "Skip to guide", exact: true })
    .click();
  await page.locator(".choices.guide img").evaluate((el) => el.decode());
  await page.addStyleTag({
    content:
      ".phoneTools,.phone:after{display:none}.choices.guide{width:300px;height:636px;position:fixed;inset:80px auto auto 40px;z-index:5;background:#f8f5ec;padding:32px 0 15px;justify-content:space-evenly}.choices.guide .carton{height:219px}.choices.guide .round{width:106px;height:106px}",
  });
  await page.mouse.move(0, 0);
  await page
    .locator(".choices.guide")
    .screenshot({ path: folder + "guide.png" });
  await page.close();
}
try {
  if (process.argv.includes("--props")) await renderProps();
  else
    for (const [width, height, s] of [
      [1440, 900, ""],
      [375, 812, "-sm"],
    ]) {
      const page = await browser.newPage({ viewport: { width, height } });
      page.on("pageerror", (e) => console.log(e.message));
      page.on("response", (r) => {
        if (!r.ok()) console.log(r.url(), r.status());
      });
      await page.goto("http://127.0.0.1:8766/");
      await page.waitForSelector("canvas[data-ready]", { timeout: 30000 });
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
          if (bytes.length <= 6000)
            throw Error("Incomplete render " + name + s);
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

import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const prefix = process.env.DOSE_ISOLATED_BUILD==="1" ? "artifacts/v3-" : "artifacts/";
const base = "http://127.0.0.1:8766";
const { release } = JSON.parse(
  fs.readFileSync("apps/workstation/src/case.json"),
);
const browser = await chromium.launch({
  channel: "msedge",
  args: [
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
    "--mute-audio",
  ],
});
const errors = [],
  steps = [],
  sizes = [],
  timing = [],
  played = [],
  frames = [];
const ok = (t) => {
  console.log("PASS", t);
  steps.push(t);
};
const check = async (page, w, h) => {
  await page.setViewportSize({ width: w, height: h });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth,
  );
  assert(overflow <= 0, "overflow " + overflow + "px at " + w);
  sizes.push([w, h]);
};
function click(p, sel) {
  return p.locator(sel).click();
}
async function shot(p, name) {
  await p.screenshot({ path: prefix + name + ".png" });
}
async function open(width, height, mode = "3d") {
  const p = await browser.newPage({
    viewport: { width, height },
    reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
  });
if(process.env.DOSE_ISOLATED_BUILD==="1"){
  const { join, resolve, sep }=await import("node:path");
  const root=resolve(".cache/web3");
  await p.route(base+"/**",async route=>{
    const pathname=new URL(route.request().url()).pathname;
    const file=join(root,pathname==="/"?"index.html":pathname);
    if(file.startsWith(root+sep)&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file});
    return route.fallback();
  });
}
  p.setDefaultTimeout(24000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (!r.url().startsWith(base)) errors.push("external request");
  });
  p.on("response", (r) => {
    if (r.status() >= 400 && r.url() !== base + "/api/me")
      errors.push([r.status(), r.url().split("?")[0]]);
  });
  await p.addInitScript((mode) => {
    if (mode === "noGL") {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...args) {
        return t.startsWith("webgl") ? null : get.call(this, t, ...args);
      };
    }
    window.played = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = async function () {
      await play.call(this);
      window.played.push(new URL(this.currentSrc).pathname);
    };
  }, mode);
  const start = Date.now();
  await p.goto(base, { waitUntil: "domcontentloaded" });
  await p.locator(".opening .cta").waitFor();
  timing.push({ mode, width, ctaMs: Date.now() - start });
  await check(p, width, height);
  if (mode === "3d") {
    const c = p.locator("canvas[data-ready]");
    await c.waitFor({ timeout: 30000 });
    frames.push(
      await c.evaluate((c) => ({
        width: c.width,
        height: c.height,
        ...JSON.parse(c.dataset.stats),
      })),
    );
    assert(frames.at(-1).width * frames.at(-1).height <= 2300000);
  } else {
    await p.waitForSelector(".world.still");
    assert.equal(await p.locator("canvas").count(), 0);
    await p.evaluate(async () => {
      let img = new Image();
      img.src = getComputedStyle(
        document.querySelector(".poster"),
      ).backgroundImage.split('"')[1];
      await img.decode();
      if (!img.width) throw Error("Missing static frame");
    });
    if (mode === "reduced")
      assert(
        !(await p.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .some((x) => x.name.includes("Scene-")),
        )),
      );
    await shot(p, "fallback-" + mode);
  }
  return p;
}
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const pick = async (p, pack, n = 1, t = "evening") => {
  for (const k of ["pack=" + pack, 'amount="' + n + '"', "time=" + t])
    await click(p, "[data-" + k + "]");
};
async function verifyAudio(p, name) {
  await p.waitForFunction(
    (n) => window.played.at(-1) === "/tamil-preview/" + n,
    name,
  );
}
async function run(p, save = false) {
  await p.locator(".opening .cta").focus();
  await p.keyboard.press("Enter");
  await p.waitForURL("**/#rehearsal");
  await verifyAudio(p, "pack");
  assert.equal((await p.locator(".phone").innerText()).trim(), "");
  assert(
    await p
      .locator(".phone button")
      .evaluateAll((list) =>
        list.every(
          (e) =>
            e.offsetHeight >= 48 &&
            e.offsetWidth >= 48 &&
            /[\u0B80-\u0BFF]/.test(e.ariaLabel),
        ),
      ),
  );
  if (save) await shot(p, "rehearsal-packs");
  assert.equal(
    await p.locator("[data-pack]").first().getAttribute("data-pack"),
    "old",
  );
  for (const [k, n] of [
    ["pack=both", "amount"],
    ['amount="1"', "time"],
    ["time=evening", "change"],
  ]) {
    await p.locator("[data-" + k + "]").focus();
    await p.keyboard.press("Space");
    await verifyAudio(p, n);
  }
  await p.getByRole("heading", { name: "Extra old pack" }).waitFor();
  if (save) await shot(p, "rehearsal-explanation");
  await btn(p, "Try again").click();
  assert.equal(
    await p.locator("[data-pack]").first().getAttribute("data-pack"),
    "new",
  );
  await pick(p, "new");
  await verifyAudio(p, "guide");
  assert.deepEqual(await p.locator(".feedback dd").allTextContents(), [
    "Extra old pack",
    "Matched the plan",
  ]);
  const playedBefore = await p.evaluate(() => window.played.length);
  await click(p, "[data-replay]");
  await p.waitForFunction((i) => window.played.length > i, playedBefore);
  await verifyAudio(p, "guide");
  if (save) await shot(p, "rehearsal-corrected");
  played.push(await p.evaluate(() => window.played));
}
try {
  const p = await open(1440, 900);
  const res = await p.request.get(base + "/Meena-r4.dose");
  const hash = (b) => createHash("sha256").update(b).digest("hex");
  assert.equal(hash(await res.body()), release.bundleSha256);
  for (const [k, v] of Object.entries(release.clips)) {
    const r = await p.request.get(base + "/tamil-preview/" + k + "?v=" + v);
    assert.equal(hash(await r.body()), v);
  }
  ok("Release r4 download and all eight live preview hashes");
  await p.mouse.move(1250, 280);
  await p.waitForFunction(
    () =>
      document.querySelector(".world").style.getPropertyValue("--drift") !==
      "0px",
  );
  await click(p, ".scrollHint");
  await btn(p, "Retake").click();
  await p.getByText("Clear retake").waitFor();
  await btn(p, "Show clarification").click();
  await p.getByText("1 whole tablet", { exact: true }).waitFor();
  await shot(p, "story-clarified");
  if(process.env.DOSE_ISOLATED_BUILD==="1"){
    assert.equal(await p.locator(".chapter").count(),7);
    await p.locator("#changes").scrollIntoViewIfNeeded();
    await shot(p,"changes");
    await p.locator("#changes").getByText("Hold for an identity check").waitFor();
  }
  await click(p, ".brand");
  await run(p, true);
  if(process.env.DOSE_ISOLATED_BUILD==="1"){
    for (const chapter of ["return","proof"]){
      await p.locator("#"+chapter).evaluate(el=>el.scrollIntoView({behavior:"instant"}));
      await shot(p,chapter);
    }
    assert.equal(await p.locator("#return li").count(),2);
    assert.deepEqual(await p.locator("#return li strong").allTextContents(),["Extra old pack","Matched the plan"]);
    await p.locator("#rehearsal").evaluate(el=>el.scrollIntoView({behavior:"instant"}));
    ok("Seven chapters, local attempt summary, comparison hold and measured evidence");
  }
  ok(
    "Desktop WebGL, gallery, keyboard entry and choices, both, swapped retry and Tamil replay",
  );
  for (const [pack, n, t, label] of [
    ["old", 1, "evening", "Wrong pack"],
    ["new", 2, "evening", "Wrong amount"],
    ["new", 1, "morning", "Wrong time"],
  ]) {
    await btn(p, "Start over").click();
    await pick(p, pack, n, t);
    await p.getByRole("heading", { name: label }).waitFor();
    await btn(p, "Skip to guide").click();
  }
  await btn(p, "Start over").click();
  await click(p, "[data-pack=old]");
  await click(p, ".phoneTools button:first-child");
  await p.locator("[data-pack=both]").waitFor();
  await btn(p, "Silent help").click();
  await click(p, "[data-request=missing_pack]");
  await p.getByRole("heading", { name: "Help requested" }).waitFor();
  await btn(p, "Skip to guide").click();
  ok("Distinct pack, amount, time and missing-pack outcomes, back and skip");
  await click(p, ".options a");
  await click(p, ".homeGuide .cta");
  await btn(p, "Pause Tamil guide").waitFor();
  await click(p, ".phoneReplay");
  await btn(p, "Replay Tamil guide").waitFor();
  await click(p, ".textLink");
  await p.locator("dialog img").evaluate((e) => e.decode());
  await shot(p, "story-android");
  await p.keyboard.press("Escape");
  assert.equal(await p.locator("dialog").count(), 0);
  await p
    .locator("canvas")
    .evaluate((c) =>
      c.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext(),
    );
  await p.locator(".world.still").waitFor();
  await p.close();
  ok(
    "Guide controls, Android transfer dialog, keyboard dismissal, context loss",
  );
  const mobile = await open(390, 844);
  await run(mobile);
  if(process.env.DOSE_ISOLATED_BUILD==="1"){
    for(const chapter of ["changes","return","proof"]){
      await mobile.locator("#"+chapter).evaluate(el=>el.scrollIntoView({behavior:"instant"}));
      await shot(mobile,"mobile-"+chapter);
    }
  }
  await mobile.close();
  ok("Mobile WebGL and full retry");
  for (const mode of ["reduced", "noGL"]) {
    const f = await open(
      mode === "reduced" ? 1366 : 375,
      mode === "reduced" ? 768 : 812,
      mode,
    );
    await run(f);
    if (mode === "reduced")
      for (const [w, h] of [
        [320, 640],
        [360, 780],
        [768, 1024],
        [900, 720],
        [1280, 720],
        [1920, 1080],
      ])
        await check(f, w, h);
    await f.close();
    ok(mode + " static fallback with both attempts and playback");
  }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    prefix+"active-journey.json",
    JSON.stringify(
      {
        base,
        browser: browser.version(),
        passed: true,
        steps,
        frames,
        played,
        sizes,
        timing,
        errors,
      },
      null,
      2,
    ),
  );
  console.log(timing, frames);
} finally {
  await browser.close();
}

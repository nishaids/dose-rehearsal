import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { unzipSync } from "fflate";
import { createHash } from "node:crypto";
process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const base = "http://127.0.0.1:8766";
const { plan } = JSON.parse(fs.readFileSync("apps/workstation/src/case.json"));
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required"],
});
const child = spawn(
  ".venv/Scripts/python.exe",
  ["-u", "-m", "scripts.ui_fixture"],
  { windowsHide: true, stdio: ["pipe", "pipe", "inherit"] },
);
const pending = [];
createInterface({ input: child.stdout }).on("line", (line) =>
  pending.shift()(JSON.parse(line)),
);
const send = (
  path,
  method = "GET",
  body = "",
  headers = { "content-type": "application/json", "x-dose-action": "local" },
) =>
  new Promise((resolve) => {
    pending.push(resolve);
    child.stdin.write(
      JSON.stringify({
        path,
        method,
        body: Buffer.from(body).toString("base64"),
        headers,
      }) + "\n",
    );
  });
const errors = [],
  steps = [],
  simulations = [];
let saved,
  uploads = 0,
  mode = "";
const page = await browser.newPage({
  viewport: { width: 1440, height: 960 },
  reducedMotion: "reduce",
});
page.setDefaultTimeout(12000);
page.on("pageerror", (e) => errors.push(e.message));
await page.route("**/api/**", async (route) => {
  const req = route.request(),
    url = new URL(req.url()),
    headers = {};
  for (const k of ["content-type", "x-dose-action", "range"])
    if (req.headers()[k]) headers[k] = req.headers()[k];
  const r = await send(
    url.pathname + url.search,
    req.method(),
    req.postDataBuffer() || "",
    headers,
  );
  let body = Buffer.from(r.body, "base64");
  if (r.status >= 400 && url.pathname != "/api/me")
    console.log(url.pathname, r.status, body.toString().slice(0, 110));
  if (
    url.pathname.endsWith("/audio") &&
    req.method() === "POST" &&
    r.status === 200
  )
    uploads++;
  if (url.pathname === "/api/results") saved = JSON.parse(body);
  if (mode && url.pathname === "/api/evidence") {
    const d = JSON.parse(body);
    d.jobs.unshift({
      id: "fixture",
      kind: "gemini",
      result: {
        state: "local fallback",
        reason: mode,
        photo: { ...d.localPhoto.before, image: "before" },
      },
    });
    body = Buffer.from(JSON.stringify(d));
  }
  await route.fulfill({ status: r.status, headers: r.headers, body });
});
const ok = (t) => {
  steps.push(t);
  console.log("PASS", t);
};
const button = (name) => page.getByRole("button", { name, exact: true });
const snap = (name) =>
  page.screenshot({
    path: "artifacts/counter-" + name + ".png",
    fullPage: true,
  });
const answer = async (pack) => {
  for (const s of ["pack=" + pack, 'amount="1"', "time=evening"])
    await page.locator("[data-" + s + "]").click();
};
const path = "/api/cases/" + plan.caseId;
const read = async () =>
  JSON.parse(Buffer.from((await send(path)).body, "base64"));
try {
  await page.goto(base + "/#counter");
  await page.getByLabel("Password").fill("fixture");
  await page.getByRole("button", { name: /Sign in/ }).click();
  await page.getByText(/Confirm amount/).waitFor();
  const data = await read();
  assert.equal(
    (
      await send(
        path + "/approve",
        "POST",
        JSON.stringify({ version: data.version }),
      )
    ).status,
    422,
  );
  await snap("draft");
  await button("Voice").click();
  assert(await button("Approve and sign").isDisabled());
  ok("Unresolved approval blocked by UI and API (422)");
  await button("Plan").click();
  await button("Use fictional clarification").click();
  await button("Save draft").click();
  await page.getByText("Draft saved", { exact: true }).waitFor();
  await page.reload();
  assert.equal(await page.getByLabel("Whole tablets").inputValue(), "1");
  await button("Review voice →").click();
  await button("Import Sarah’s recordings").click();
  await page.getByText(/Saved audio imported/).waitFor();
  assert.equal(uploads, 8);
  assert(await button("Approve and sign").isDisabled());
  ok(
    "Clarification persisted, all eight existing clips imported, review still required",
  );
  await snap("voice");
  await page.locator("article>audio").evaluate(async (a) => {
    a.playbackRate = 8;
    await a.play();
  });
  await page.getByLabel(/As a fluent reviewer/).check();
  await button("Record review").click();
  await button("Approve and sign").click();
  await page.getByText("Signed plan ready").waitFor();
  await snap("issued");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download signed Android/ }).click();
  const d = await download;
  assert.match(d.suggestedFilename(), /\.dose$/);
  const z = unzipSync(fs.readFileSync(await d.path()));
  assert(z["signature.der"].length > 60);
  const manifest = JSON.parse(new TextDecoder().decode(z["manifest.json"]));
  assert.deepEqual(manifest.media, plan.media);
  for (const [name, digest] of Object.entries(plan.media))
    assert.equal(createHash("sha256").update(z[name]).digest("hex"), digest);
  ok(
    "Isolated automated review, approval and signed download with ten matching media hashes",
  );
  const issued = await read();
  await button("Practice").click();
  await answer("both");
  await page.getByRole("heading", { name: "Extra old pack" }).waitFor();
  await button("Try again").click();
  assert.equal(
    await page.locator("[data-pack]").first().getAttribute("data-pack"),
    "new",
  );
  await answer("new");
  await page.getByText("Counter session recorded").waitFor();
  assert.deepEqual(saved.scores, [["extra_old_pack"], []]);
  await page.locator("[data-replay]").click();
  await page.waitForFunction(() =>
    performance
      .getEntriesByType("resource")
      .some((r) => r.name.includes("revision-audio/1?prompt=guide")),
  );
  assert.deepEqual(await read(), issued);
  await snap("practice");
  ok(
    "Both → extra_old_pack → swapped → matched, revision guide loaded, plan unchanged",
  );
  await page.getByLabel("Practising as").selectOption("caregiver");
  assert.equal(await page.locator(".phone").count(), 0);
  await page.getByLabel(/Caregiver has/).check();
  await button("Silent help").click();
  await page.locator("[data-request=missing_pack]").click();
  await page.getByText(/Missing pack · Pause/).waitFor();
  await button("Skip to guide").click();
  await page.getByText("Counter session recorded").waitFor();
  await button("Follow-up").click();
  await page.getByText(/Help — missing pack/).waitFor();
  await snap("follow-up");
  ok("Caregiver consent, silent missing pack, skip and returned session");
  await button("Evidence").click();
  const demo = page.getByText("Compare four fictional medicines");
  await demo.click();
  for (const state of ["replacement", "continued", "discontinued", "started"]) {
    await page.getByText(new RegExp("^" + state + " · ")).waitFor();
  }
  await demo.click();
  ok("Four synthetic transitions shown separately from the signable plan");
  await snap("evidence");
  for (mode of ["HTTP 429", "Timed out"]) {
    await page
      .getByText("Gemini " + mode, { exact: false })
      .first()
      .waitFor();
    simulations.push(mode);
  }
  ok("Saved run and simulated Gemini fallback states");
  await page.setViewportSize({ width: 360, height: 780 });
  for (const tab of [
    "Plan",
    "Voice",
    "Practice",
    "History",
    "Evidence",
    "Follow-up",
  ]) {
    await button(tab).click();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      tab + " overflow",
    );
  }
  ok("Staff tabs at 360 px");
  await button("Sign out").click();
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    "artifacts/browser-test.json",
    JSON.stringify(
      {
        passed: true,
        browser: browser.version(),
        fixture: "Disposable ASGI clinic, automated test review only",
        steps,
        simulations,
        uploads,
        errors,
      },
      null,
      2,
    ),
  );
} catch (e) {
  console.log(
    "UI status",
    await page
      .locator(".status")
      .textContent({ timeout: 1500 })
      .catch(() => ""),
  );
  await snap("failure");
  throw e;
} finally {
  await browser.close();
  child.stdin.end();
}

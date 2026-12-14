import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const base = "http://127.0.0.1:8766";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({
  viewport: { width: 1440, height: 960 },
  reducedMotion: "reduce",
});
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.route("**/*", (route) => {
  const r = route.request(),
    url = new URL(r.url());
  if (
    url.origin !== base ||
    (r.method() !== "GET" &&
      !["/api/login", "/api/logout"].includes(url.pathname))
  )
    return route.abort();
  return route.continue();
});
try {
  const response = await page.goto(base + "/#counter");
  assert.equal(
    (await response.text()).trim(),
    fs.readFileSync("apps/workstation/dist/index.html", "utf8").trim(),
  );
  const password = JSON.parse(
    fs.readFileSync(".private/demo-logins.json"),
  ).pharmacist;
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /Sign in/ }).click();
  await page.getByRole("button", { name: "Evidence", exact: true }).click();
  await page
    .locator(".photos")
    .getByText("Saved Gemini result", { exact: false })
    .first()
    .waitFor();
  const count = await page
    .locator(".photos")
    .getByText("Saved Gemini result", { exact: false })
    .count();
  assert.equal(count, 2);
  const text = await page.locator(".workspace").innerText();
  assert(text.includes("Adaption · succeeded") && text.includes("21.08%"));
  await page.screenshot({
    path: "artifacts/active-evidence.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByLabel("Password").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS live build, authenticated evidence, both saved Gemini results, completed Adaption run, sign-out",
  );
} finally {
  await browser.close();
}

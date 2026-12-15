import assert from "node:assert/strict";
import { chromium } from "playwright";

const {
  DOSE_TEST_URL: origin,
  DOSE_TEST_CHROMIUM: executablePath,
  DOSE_ADMIN_EMAIL: email,
  DOSE_ADMIN_PASSWORD: password,
  DOSE_SMOKE_PACKAGE: packagePhoto,
} = process.env;
assert(origin && executablePath && email && password && packagePhoto,
  "Supply the isolated server URL, Chromium path, test admin credentials and synthetic package photo");
assert(["127.0.0.1", "localhost"].includes(new URL(origin).hostname),
  "Run against a disposable local test server");
const browser = await chromium.launch({ executablePath });
try {
  async function register(page, name) {
    await page.goto(origin + "/#prescriptions");
    await page.getByRole("button", { name: "Create an account", exact: true }).click();
    await page.getByLabel("Account name").fill(name);
    await page.getByLabel("Password", { exact: true }).fill("fictional-strong-password");
    await page.getByRole("button", { name: "Create account", exact: true }).click();
  }

  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "UTC" });
  const errors = [];
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(error.message));
  await register(page, "browserpatient");
  const time = new Date(Date.now() + 180000).toISOString().slice(11, 16);
  await page.getByLabel("Or paste prescription text").fill("Fictional Arbor | 100 mg | tablet | 1 tablet | OD " + time + " PC");
  await page.getByLabel("This is fictional").check();
  await page.getByRole("button", { name: "Upload and transcribe" }).click();
  await page.getByText(/1 medicine.*local transcription/).waitFor();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await page.goto(origin + "/#prescription-review");
  await page.getByLabel("Administrator email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("button", { name: /^[a-f0-9]{8} ·/ }).click();
  const source = await page.getByRole("link", { name: /Open original prescription/ }).getAttribute("href");
  assert.match(await (await page.request.get(origin + source)).text(), /Fictional Arbor/);
  await page.getByLabel("Brand name").fill("Arbor Sample");
  await page.getByLabel("Checked against the original").check();
  await page.getByLabel("I reviewed every medicine").check();
  await page.getByRole("button", { name: "Approve plan version" }).click();
  await page.getByText("Approved plan version 1", { exact: true }).waitFor();

  await page.goto(origin + "/#prescriptions");
  await page.getByRole("button", { name: "Scan package" }).click();
  await page.getByLabel("Choose a package photo").setInputFiles(packagePhoto);
  await page.getByText("Package matches the reviewed plan. Record intake separately.").waitFor();
  assert.equal((await (await page.request.get(origin + "/api/adherence/history")).json()).summary.taken, 0);
  await page.getByRole("button", { name: "Create a read-only invitation" }).click();
  const code = await page.locator(".rx-code code").textContent();
  const caregiver = await browser.newPage();
  await register(caregiver, "browsertestcaregiver");
  await caregiver.getByLabel("Invitation code").fill(code);
  await caregiver.getByRole("button", { name: "Accept read-only invitation" }).click();
  await caregiver.getByRole("heading", { name: "Caregiver view 1", exact: true }).waitFor();
  assert.equal(await caregiver.getByRole("button", { name: "Confirm taken" }).count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS patient upload, MongoDB reviewer sign-in, approval, package OCR, mobile viewport and read-only caregiver view");
} finally {
  await browser.close();
}

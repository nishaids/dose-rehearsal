import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { unzipSync } from "fflate";
import { createHash, generateKeyPairSync, sign, randomUUID } from "node:crypto";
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
page.setDefaultTimeout(22000);
if(process.env.DOSE_ISOLATED_BUILD==="1"){
  const { join, resolve, sep }=await import("node:path");
  const root=resolve(".cache/web3");
  await page.route(base+"/**",async route=>{
    const pathname=new URL(route.request().url()).pathname;
    const file=join(root,pathname==="/"?"index.html":pathname);
    if(file.startsWith(root+sep)&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file});
    return route.fallback();
  });
}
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
  if (process.env.DOSE_ISOLATED_BUILD==="1") {
    await page.getByText(/Release is blocked until these fields.*amount/).waitFor();
    const changed={...data.draft, clarification:"Use new pack, one tablet, evening after food.", clarified_by:"Fictional staff"};
    assert.equal((await send(path,"PUT",JSON.stringify({version:data.version,draft:changed}))).status,200);
    await page.reload();
    await button("Voice").click();
    await button("Restore the original source text").click();
    await page.getByText(/Original source restored/).waitFor();
    assert.equal((await read()).draft.clarification,"");
    ok("Missing quantity warning and source restoration after an omitted stop instruction");
    await button("Plan").click();
    const panel=page.locator(".scanPanel");
    await panel.locator("summary").click();
    await panel.getByLabel("Prescription file").setInputFiles({name:"printed.png",mimeType:"image/png",buffer:fs.readFileSync("fixtures/synthetic/printed.png")});
    await panel.getByLabel(/permission to process/).check();
    await button("Read document").click();
    await panel.getByText(/Page 1 .*Pack B/).waitFor();
    await panel.getByLabel("Patient name on record").fill("Meena Ramesh");
    await panel.getByLabel("Second patient identifier").fill("VIT-2041-778");
    await panel.getByLabel(/compared every line/).check();
    await button("Save verified transcription").click();
    await page.getByText(/Source saved. Confirm each/).waitFor();
    const scanned=await read();
    assert.equal(scanned.draft.doctor,data.draft.doctor);
    assert.equal(scanned.draft.amount,null);
    assert.equal(scanned.reviewed,false);
    await page.getByLabel("Current pack").selectOption("new");
    await page.getByLabel("Time of day").selectOption("evening");
    await page.getByLabel("Food cue").selectOption("after");
    await button("Save draft").click();
    await page.getByText("Draft saved",{exact:true}).waitFor();
    ok("Image upload, line evidence, patient confirmation, cleared fields and new draft");
  } else await button("Plan").click();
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
  if(process.env.DOSE_ISOLATED_BUILD==="1"){
    for (const code of ["SIM-B-2","SIM-B"]){
      await page.getByLabel("Fictional pack code").fill(code);
      await button("Check pack").click();
      if(code==="SIM-B-2"){
        await page.getByText(/Quarantine this pack.*strength/).waitFor();
        assert(await button("Record review").isDisabled());
        await snap("quarantine");
      } else await page.getByText(/Fictional product matched/).waitFor();
    }
    ok("Look-alike wrong strength quarantined, corrected fictional pack verified");
    const mock=await browser.newPage({viewport:{width:540,height:300}});
    await mock.setContent('<main style="font:26px sans-serif;border:4px solid teal;padding:24px">FICTIONAL B · SIM-B<br>Practice B · Synthetic alpha<br>1 mg · oral tablet<br>Batch TEST-1 · Exp 2099-12-31<br>For rehearsal only</main>');
    const back=await mock.screenshot({type:"jpeg"});
    await mock.close();
    const capture=page.locator(".packViews");
    await capture.locator("summary").click();
    for(const [side,buffer] of [["front",fs.readFileSync("fixtures/synthetic/new.jpg")],["back",back]]){
      await capture.locator('input[name="'+side+'"]').setInputFiles({name:side+".jpg",mimeType:"image/jpeg",buffer});
    }
    await capture.getByLabel("Code on photographed pack").fill("SIM-B");
    await capture.getByLabel("Batch").fill("TEST-1");
    await capture.getByLabel("Expiry date").fill("2099-12-31");
    await capture.locator("select").selectOption("yes");
    await capture.getByRole("checkbox").check();
    await button("Record both views").click();
    await page.getByText(/Pack check recorded/).waitFor();
    assert((await read()).product.views.front);
    ok("Paired fictional package photographs bound to review");
  }
  await snap("voice");
  await page.locator("article>audio").evaluate(async (a) => {
    a.playbackRate = 8;
    await a.play();
  });
  await page.getByLabel(/As a fluent reviewer/).check();
  await button("Record review").click();
  await page.getByText(/A different authorized colleague/).waitFor();
  assert(await button("Approve and sign").isDisabled());
  await button("Sign out").click();
  await page.getByLabel("Staff account").fill("checker");
  await page.getByLabel("Password").fill("fixture");
  await page.getByRole("button",{name:/Sign in/}).click();
  await button("Voice").click();
  await button("Approve and sign").click();
  await page.getByText("Signed plan ready").waitFor();
  assert.equal((await send(path+"/bundle/1")).status,409);
  await button("Verify patient before download").click();
  await page.getByLabel("Full name as recorded").fill("Meena Ramesh");
  await page.getByLabel("hospital number").fill("VIT-2041-778");
  await page.getByLabel(/I checked both identifiers/).check();
  await button("Verify two identifiers and release").click();
  await page.getByText(/Frozen handoff at revision/).waitFor();
  await button("History").click();
  await snap("issued");
  ok("Independent roster identities and mandatory two-identifier handoff before download");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download signed Android/ }).click();
  const d = await download;
  assert.match(d.suggestedFilename(), /\.dose$/);
  const z = unzipSync(fs.readFileSync(await d.path()));
  assert(z["signature.der"].length > 60);
  const manifest = JSON.parse(new TextDecoder().decode(z["manifest.json"]));
  const expectedMedia={...plan.media};
  if(process.env.DOSE_ISOLATED_BUILD==="1")
    expectedMedia["new.jpg"]=(await read()).product.views.front;
  assert.deepEqual(manifest.media, expectedMedia);
  for (const [name, digest] of Object.entries(expectedMedia))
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
  await page.getByText(/No receipt/).waitFor();
  const keys=generateKeyPairSync("ec",{namedCurve:"prime256v1"});
  const pub=keys.publicKey.export({type:"spki",format:"der"});
  const payload=Buffer.from(JSON.stringify({format:"dose-return-v1",type:"receipt",caseId:manifest.caseId,
    revision:manifest.revision,status:"active",manifest:createHash("sha256").update(z["manifest.json"]).digest("hex")}));
  const receipt=Buffer.from(JSON.stringify({publicKey:pub.toString("base64"),payload:payload.toString("base64"),
    signature:sign("sha256",payload,keys.privateKey).toString("base64")}));
  await page.getByLabel("Device fingerprint").fill(createHash("sha256").update(pub).digest("hex"));
  await page.locator(".handoff input[type=file]").setInputFiles({name:"receipt.json",mimeType:"application/json",buffer:receipt});
  await button("Pair and verify receipt").click();
  await page.getByText(/Signed installation receipt received/).waitFor();
  if(process.env.DOSE_ISOLATED_BUILD==="1"){
    const signed = Buffer.from(JSON.stringify({...JSON.parse(payload.toString()),type:"practice",
      summary:{caseId:manifest.caseId,revision:1,id:randomUUID(),role:"patient",practiceDate:new Date().toISOString().slice(0,10),
      attempts:[{choice:"both",amount:1,time:"evening"},{choice:"new",amount:1,time:"evening"}],help:["staff"]}}));
    const envelope = Buffer.from(JSON.stringify({publicKey:pub.toString("base64"),payload:signed.toString("base64"),
      signature:sign("sha256",signed,keys.privateKey).toString("base64")}));
    await page.locator(".handoff input[type=file]").setInputFiles({name:"practice.json",mimeType:"application/json",buffer:envelope});
    await button("Verify signed file").click();
    await page.getByText(/Signed returns awaiting follow-up · 1/).waitFor();
    for (const action of ["escalate","review_complete"]){
      await page.getByText("Record staff follow-up").click();
      await page.getByLabel("Staff action").selectOption(action);
      await page.getByLabel("Follow-up note without identifiers").fill("Fictional supervised review for the two-pack choice.");
      await button("Save local follow-up").click();
      await page.getByText("checker · "+action.replaceAll("_"," ")+" · Fictional",{exact:false}).waitFor();
    }
    await page.getByText(/Signed returns awaiting follow-up · 0/).waitFor();
    ok("Verified practice import, staff escalation and independent local review history");
  }
  await snap("follow-up");
  await button("Safety").click();
  await page.getByText("Authorization history").click();
  await page.getByText(/release authorized/).first().waitFor();
  await page.getByText("Revoke staff sessions").click();
  await page.getByRole("combobox",{name:"Account"}).selectOption("pharmacist");
  await page.getByLabel("Reason without patient details").fill("Disposable test of a counter left unlocked.");
  await page.getByLabel(/Sign out all sessions/).check();
  await button("Confirm revocation").click();
  await page.getByText(/Sessions revoked/).waitFor();
  await snap("safety");
  ok("Staff roster, release audit, session revocation and unconfirmed receipt");
  ok("Caregiver consent, silent missing pack, skip and returned session");
  await button("Evidence").click();
  if(process.env.DOSE_ISOLATED_BUILD==="1"){
    const panel=page.locator("details.engineering");
    await panel.locator("summary").first().click();
    await panel.getByText("29 matching records").waitFor();
    await panel.getByLabel("Register group").selectOption("LIM-");
    await panel.getByText("120 matching records").waitFor();
    await panel.getByLabel("Search records").fill("LIM-057");
    await panel.getByText(/LIM-057 · Assistive/).click();
    await panel.getByText("Comparison sources").click();
    assert.equal(await panel.locator("h4").count(),8);
    await snap("engineering");
    await panel.locator("summary").first().click();
    ok("Engineering evidence, original and additional records, accessibility and comparison sources");
  }
  const demo = page.getByText("Compare four fictional medicines");
  await demo.click();
  for (const state of ["replacement", "continued", "discontinued", "started"]) {
    await (process.env.DOSE_ISOLATED_BUILD==="1"
      ? page.locator(".transitionReview").getByRole("heading",{name:new RegExp("^"+state+" · ")})
      : page.getByText(new RegExp("^"+state+" · "))).waitFor();
  }
  await page.getByText(/Quarantine/).first().waitFor();
  if(process.env.DOSE_ISOLATED_BUILD==="1"){
    const courses=JSON.parse(fs.readFileSync("fixtures/synthetic/transitions.json"));
    Object.assign(courses.current.medications[0],{weekdays:[1,3],times:["07:00","19:00"],end:"2099-01-01"});
    await page.locator(".transitionReview input").setInputFiles({name:"courses.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(courses))});
    await page.getByText("Uploaded training comparison").waitFor();
    await page.getByText(/Mon, Wed.*2099/).waitFor();
    await page.getByText("Exercise drafts for staff").first().click();
    await page.getByText("recurrence · 1 / 3").waitFor();
    ok("Custom transition comparison generates recurrence and duration exercises");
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
    "Safety",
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
  await button("History").click();
  page.once("dialog", d=>d.accept());
  await button("Issue withdrawal").click();
  await page.getByText(/Issued r2 · withdrawn/).first().waitFor();
  await button("Follow-up").click();
  await page.getByText(/phone last confirmed revision 1/).waitFor();
  await page.getByText(/Urgent follow-up required/).waitFor();
  await snap("stale-receipt");
  ok("Signed test-device enrollment and stale withdrawal receipt escalation");
  const duplicate = async (stage) => {
    await button("Safety").click();
    await page.getByText("Resolve duplicate patient records").click();
    const form=page.locator("form").filter({has:button("Submit duplicate check")});
    await form.locator('select[name="stage"]').selectOption(stage);
    for(const [name,label] of [["source","Meenaa R."],["into","Meena R."]]){
      const select=form.locator("select[name="+name+"]");
      await select.selectOption(await select.locator("option").filter({hasText:label}).getAttribute("value"));
    }
    for(const [name,value] of Object.entries({source_name:"Meenaa Ramesh",source_label:"Meenaa R.",name:"Meena Ramesh",second:"VIT-2041-778",reason:"Checked fictional hospital number and both source records."})){
      await form.locator("input[name="+name+"]").fill(value);
    }
    await form.getByRole("checkbox").check();
    await button("Submit duplicate check").click();
    await page.getByLabel("Staff account").waitFor();
  };
  await duplicate("request");
  await page.getByLabel("Staff account").fill("pharmacist");
  await page.getByLabel("Password").fill("fixture");
  await page.getByRole("button",{name:/Sign in/}).click();
  await duplicate("confirm");
  await page.getByLabel("Staff account").fill("checker");
  await page.getByLabel("Password").fill("fixture");
  await page.getByRole("button",{name:/Sign in/}).click();
  await button("Safety").click();
  await page.getByText("Resolve duplicate patient records").click();
  await page.getByText(/Only one patient record/).waitFor();
  await button("Sign out").click();
  ok("Two different staff independently check duplicate records with sign-out between steps");
  await page.getByLabel("Staff account").fill("registrar");
  await page.getByLabel("Password").fill("fixture");
  await page.getByRole("button",{name:/Sign in/}).click();
  await page.getByText("Manage pharmacist").click();
  const form=page.locator(".governance details[open]");
  await form.getByRole("combobox",{name:/Decision/}).selectOption("suspend");
  await form.locator('input[name="reason"]').fill("Training roster suspension during browser verification");
  await form.getByRole("checkbox").check();
  await form.getByRole("button").click();
  await page.getByText(/pharmacist · suspended/).first().waitFor();
  await snap("roster");
  ok("Registry administrator suspends fictional membership on mobile");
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

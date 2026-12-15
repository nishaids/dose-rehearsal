import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Camera, CheckCircle2, HelpCircle, TriangleAlert, Volume2 } from "lucide-react";
import { api, err } from "./api";
import "./prescription.css";

type Med = {
  id?: string; medicine_name_as_written?: string; generic_name?: string; brand_name?: string;
  strength?: string; strength_unit?: string; dosage_form?: string; dose_quantity?: number; dose_unit?: string;
  frequency_type: string; timing_slots: string[]; clock_times: string[]; meal_relation: string;
  weekday?: string; interval_days?: number; specific_dates: string[]; start_date?: string; end_date?: string;
  treatment_duration_raw?: string; duration_days?: number; instructions_raw?: string; aliases?: string[];
  uncertain_fields: string[]; field_confidence?: Record<string, number>; needs_review: boolean; confidence: number;
};
type Draft = {
  id: string; revision: number; created_at: number; source_available: boolean; engine: string | null; provider_message: string | null;
  draft: { medications: Med[]; readable: boolean; prescriber_notes_raw: string | null } | null;
};
type Plan = { id: string; version: number; timezone: string; approved_at: number; medications: Med[] };
type Result = {
  overall_verdict: "green" | "red" | "amber"; reason_code: string; needs_retake: boolean;
  engine?: string; provider_message?: string; alias_match_used?: boolean;
};
type Dose = {
  id: string; slot: string; day: string; due: number; medicine: Med; status: string;
  can_scan: boolean; can_record: boolean; scan: Result | null; actual: number | null; plan_version: number;
};
type Totals = {
  scheduled: number; eligible: number; taken: number; partial: number; pending: number;
  missed: number; skipped: number; percentage: number | null;
};
type Progress = {
  summary: Totals; daily: Record<string, Totals>; weekly: Record<string, Totals>; monthly: Record<string, Totals>;
  medicines: Record<string, Totals>; slots: Record<string, Totals>; missed: Dose[]; streak: number;
};
type Overview = { patient_id: string; plan: Plan | null; doses: Dose[]; adherence: Progress };
type Preference = { enabled: boolean; lead_minutes: number };
type PushConfig = { public_key: string | null; subscribed: boolean };
const features = ["once_daily", "twice_daily", "three_times_daily", "four_times_daily", "meal_based", "weekly", "every_n_days", "specific_dates", "prn", "unclear"];
const meals = ["not_specified", "before_food", "after_food", "with_food", "empty_stomach"];
const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const slots = ["breakfast", "lunch", "dinner", "bedtime", "morning", "afternoon", "evening", "night"];
const pretty = (value: string) => value.replaceAll("_", " ");
const clock = (due: number, zone?: string) => new Date(due * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: zone });
const quantity = (med: Med) => [med.dose_quantity, med.dose_unit].filter(Boolean).join(" ");
const strengthLabel = (med: Med) => /^\d+(?:[.,]\d+)?$/.test(med.strength ?? "")
  ? [med.strength, med.strength_unit].filter(Boolean).join(" ") : med.strength;
const emptyMed = (): Med => ({
  frequency_type: "unclear", timing_slots: [], clock_times: [], specific_dates: [], meal_relation: "not_specified",
  uncertain_fields: [], needs_review: true, confidence: 0,
});
const reasons: Record<string, string> = {
  full_match: "Package matches the reviewed plan. Record intake separately.",
  strength_mismatch: "The printed strength differs from the plan.",
  dosage_form_mismatch: "The printed dosage form differs from the plan.",
  name_not_in_plan: "This package does not match the current medicine.",
  different_session_medicine: "This package belongs to a different medicine in this session.",
  unreadable: "Show one package with its printed text visible.",
  multiple_packages: "Show only one package.",
  ambiguous_candidates: "Ask the reviewer to check which medicine this package belongs to.",
  low_confidence_extraction: "Show the side with a clear name, strength and dosage form.",
  strength_unreadable: "Show the side with the strength printed on it.",
};

function Feedback({ result, speak }: { result: Result; speak: (message: string) => void }) {
  const Icon = result.overall_verdict === "green" ? CheckCircle2 : result.overall_verdict === "red" ? TriangleAlert : HelpCircle;
  const label = { green: "Package match", red: "Mismatch", amber: "Needs a check" }[result.overall_verdict];
  const detail = reasons[result.reason_code];
  return <div role="status" className={"rx-feedback " + result.overall_verdict}>
    <Icon aria-hidden /><div><strong>{label}</strong><p>{detail}</p>
      {result.provider_message && <small>{result.provider_message}</small>}
    </div><button type="button" aria-label="Read scan result" onClick={() => speak(label + ". " + detail)}><Volume2 size={18} /></button>
  </div>;
}

function CameraInput({ send }: { send: (file: File) => Promise<void> }) {
  const element = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const alive = useRef(true);
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState("");
  function close() {
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
  }
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; close(); };
  }, []);
  useEffect(() => {
    if (open && element.current) element.current.srcObject = stream.current;
  }, [open]);
  async function start() {
    setProblem("");
    try {
      const camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      if (!alive.current) { camera.getTracks().forEach(track => track.stop()); return; }
      close();
      stream.current = camera;
      setOpen(true);
    } catch {
      setProblem("Camera unavailable. Select a package photo instead.");
    }
  }
  function capture() {
    const view = element.current;
    if (!view?.videoWidth) return setProblem("Wait for the camera preview.");
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(view.videoWidth, view.videoHeight));
    canvas.width = Math.round(view.videoWidth * scale);
    canvas.height = Math.round(view.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(view, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
      if (!blob) return setProblem("Could not capture the image.");
      close();
      setOpen(false);
      void send(new File([blob], "package.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.88);
  }
  return <div className="rx-camera">
    {open ? <><video ref={element} autoPlay muted playsInline /><button type="button" onClick={capture}>Capture package</button>
      <button type="button" onClick={() => { close(); setOpen(false); }}>Close camera</button></> :
      <button type="button" onClick={() => void start()}><Camera size={18} /> Open camera</button>}
    <label>Choose a package photo<input type="file" accept="image/jpeg,image/png" onChange={event => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (file) void send(file);
    }} /></label>
    {problem && <p role="status">{problem}</p>}
  </div>;
}

function Metrics({ data }: { data: Progress }) {
  const total = data.summary;
  const chart = (title: string, values: Record<string, Totals>) => <div>
    <h3>{title}</h3>{Object.entries(values).slice(-12).map(([label, row]) => <div className="rx-bar" key={label}>
      <span>{pretty(label)}</span><meter min={0} max={100} value={row.percentage ?? 0} aria-label={label + " adherence"} />
      <b>{row.percentage === null ? "—" : row.percentage + "%"}</b>
    </div>)}
  </div>;
  return <section className="rx-panel">
    <h2>Adherence</h2>
    <div className="rx-metrics">
      <strong>{total.percentage === null ? "—" : total.percentage + "%"}</strong>
      <span>{total.taken} of {total.eligible} due taken</span><span>{total.pending} pending</span>
      <span>{total.partial} partial</span><span>{total.skipped} skipped</span><span>{total.missed} missed</span>
      <span>{data.streak} consecutive completed days</span>
    </div>
    <div className="rx-grid">
      {chart("Today by slot", data.slots)}{chart("Daily", data.daily)}{chart("Weekly", data.weekly)}
      {chart("Monthly", data.monthly)}{chart("By medicine", data.medicines)}
    </div>
    {!!data.missed.length && <details><summary>Missed dose timeline</summary><ul>
      {data.missed.map(dose => <li key={dose.id}>{dose.day} · {dose.medicine.medicine_name_as_written} · plan {dose.plan_version}</li>)}
    </ul></details>}
  </section>;
}

function DoseCard({ dose, zone, speak, perform }: {
  dose: Dose; zone?: string; speak: (message: string) => void;
  perform: (operation: () => Promise<unknown>) => Promise<void>;
}) {
  const [amount, setAmount] = useState("");
  const [scanOpen, setScanOpen] = useState(false);
  const [syntheticPhoto, setSyntheticPhoto] = useState(false);
  const [result, setResult] = useState<Result | null>(dose.scan);
  const med = dose.medicine;
  useEffect(() => { setResult(dose.scan); }, [dose.scan]);
  return <article className="rx-dose">
    <h3>{med.medicine_name_as_written}</h3>
    <p>{strengthLabel(med)} · {quantity(med)} · {clock(dose.due, zone)}</p>
    {med.meal_relation !== "not_specified" && <p>{pretty(med.meal_relation)}</p>}
    {med.instructions_raw && <p className="rx-raw">{med.instructions_raw}</p>}
    <p className="rx-state">{pretty(dose.status)}{dose.actual !== null ? " · reported " + dose.actual : ""}</p>
    <div className="rx-actions">
      <button type="button" onClick={() => speak([med.medicine_name_as_written, strengthLabel(med), quantity(med), clock(dose.due, zone)].join(". "))}>
        <Volume2 size={18} /> Read dose
      </button>
      {dose.can_scan && <button type="button" onClick={() => setScanOpen(!scanOpen)}>{scanOpen ? "Close scan" : result ? "Scan again" : "Scan package"}</button>}
      {result && result.overall_verdict !== "green" && <button type="button" onClick={() => void perform(async () => {
        await api("/api/doses/" + dose.id + "/report-scan", "POST");
        speak("Scan sent for review.");
      })}>Report for review</button>}
    </div>
    {scanOpen && dose.can_scan && <><label className="rx-check"><input type="checkbox" checked={syntheticPhoto} onChange={event => setSyntheticPhoto(event.target.checked)} /> Permit Gemini for this fictional photo with no real patient information</label><CameraInput send={file => perform(async () => {
      const form = new FormData();
      form.set("file", file);
      form.set("occurrence_id", dose.id);
      form.set("synthetic", String(syntheticPhoto));
      const read = await api<Result>("/api/medicine-scans", "POST", form);
      setResult(read);
      setScanOpen(false);
    })} /></>}
    {result && <Feedback result={result} speak={speak} />}
    {dose.can_record && <>
      {dose.status === "matched" && <form className="rx-actions" onSubmit={event => {
        event.preventDefault();
        void perform(() => api("/api/doses/" + dose.id + "/confirm-taken", "POST", { quantity: Number(amount) }));
      }}><label>Quantity actually taken<input type="number" step="any" min="0.000001" required value={amount} onChange={event => setAmount(event.target.value)} /></label>
        <button className="rx-primary">Confirm taken</button></form>}
      <button type="button" onClick={() => void perform(() => api("/api/doses/" + dose.id + "/skip", "POST"))}>Record as skipped</button>
    </>}
  </article>;
}

export default function Prescription() {
  const [signed, setSigned] = useState(false);
  const [checking, setChecking] = useState(true);
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [today, setToday] = useState<{ day: string; doses: Dose[] } | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [overviews, setOverviews] = useState<Overview[]>([]);
  const [pref, setPref] = useState<Preference>({ enabled: false, lead_minutes: 15 });
  const [notice, setNotice] = useState("");
  const [push, setPush] = useState<PushConfig>({ public_key: null, subscribed: false });
  const [code, setCode] = useState("");
  const [invite, setInvite] = useState("");
  const [contrast, setContrast] = useState(false);
  const [language, setLanguage] = useState("en");
  const [sample, setSample] = useState("");
  const [synthetic, setSynthetic] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  function speak(message: string) {
    if (!("speechSynthesis" in window)) return;
    const audio = new SpeechSynthesisUtterance(message);
    audio.lang = language;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(audio);
  }

  async function refresh() {
    const [nextDrafts, currentPlan, doses, adherence, caregiver, reminder, browserPush] = await Promise.all([
      api<Draft[]>("/api/prescriptions"), api<Plan | null>("/api/plans/current"),
      api<{ day: string; doses: Dose[] }>("/api/doses/today"), api<Progress>("/api/adherence/history"),
      api<Overview[]>("/api/caregiver/overview"), api<Preference>("/api/reminders/preferences"),
      api<PushConfig>("/api/reminders/push"),
    ]);
    setDrafts(nextDrafts); setPlan(currentPlan); setToday(doses); setProgress(adherence); setOverviews(caregiver); setPref(reminder); setPush(browserPush);
  }

  useEffect(() => {
    void api("/api/patient/me").then(async () => {
      setSigned(true);
      await refresh();
    }).catch(() => undefined).finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!signed || !pref.enabled || push.subscribed) return;
    let active = true;
    async function poll() {
      const notices = await api<{ slot: string; due: number; phase: string }[]>("/api/reminders/claim", "POST");
      if (!active || !notices.length) return;
      const message = notices.map(next => pretty(next.slot) + " at " + clock(next.due, plan?.timezone)).join(" · ");
      setNotice(message);
      if ("Notification" in window && Notification.permission === "granted") new Notification("Dose Rehearsal", { body: "Open the fictional workspace to see your reminder." });
    }
    const timer = window.setInterval(() => { void poll().catch(() => undefined); }, 30000);
    void poll().catch(() => undefined);
    return () => { active = false; window.clearInterval(timer); };
  }, [signed, pref.enabled, push.subscribed, plan?.timezone]);

  async function perform(operation: () => Promise<unknown>) {
    setBusy(true); setStatus("");
    try { await operation(); await refresh(); }
    catch (error) { setStatus(err(error)); }
    finally { setBusy(false); }
  }

  async function subscribeToPush() {
    if (!push.public_key || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      throw Error("This browser cannot receive background reminders");
    }
    if (await Notification.requestPermission() !== "granted") throw Error("Browser notification permission is required");
    await navigator.serviceWorker.register("/rx-reminders.js");
    const registration = await navigator.serviceWorker.ready;
    const previous = await registration.pushManager.getSubscription();
    const key = Uint8Array.from(atob(push.public_key.replace(/-/g, "+").replace(/_/g, "/")), char => char.charCodeAt(0));
    const subscription = previous ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const data = subscription.toJSON();
    await api("/api/reminders/push", "POST", {
      endpoint: data.endpoint, public_key: data.keys?.p256dh, auth_secret: data.keys?.auth,
    });
    await api("/api/reminders/preferences", "POST", { ...pref, enabled: true });
  }

  async function stopPush() {
    await api("/api/reminders/push", "DELETE");
    const registration = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    const subscription = await registration?.pushManager?.getSubscription();
    await subscription?.unsubscribe();
  }

  function signIn(event: FormEvent) {
    event.preventDefault();
    void perform(async () => {
      await api("/api/patient/" + mode, "POST", { login, password });
      setPassword("");
      setSigned(true);
    });
  }

  async function upload(event: FormEvent) {
    event.preventDefault();
    await perform(async () => {
      const form = new FormData();
      form.set("synthetic", String(synthetic));
      const source = file.current?.files?.[0];
      if (source) form.set("file", source);
      else form.set("text", sample);
      const uploaded = await api<{ id: string }>("/api/prescriptions/upload", "POST", form);
      if (file.current) file.current.value = "";
      setSample("");
      await api("/api/prescriptions/" + uploaded.id + "/extract", "POST");
    });
  }

  const grouped = new Map<string, Dose[]>();
  today?.doses.forEach(dose => grouped.set(dose.slot, [...(grouped.get(dose.slot) ?? []), dose]));
  return <div id="prescriptions" className={"rx-page" + (contrast ? " rx-contrast" : "")}>
    <header className="rx-heading">
      <div><p className="rx-kicker">Fictional rehearsal</p><h1>Prescription workspace</h1></div>
      <div className="rx-actions"><a href="#prescription-review">Reviewer workspace</a>
        <button type="button" aria-pressed={contrast} onClick={() => setContrast(!contrast)}>Large, high-contrast text</button>
        {signed && <button type="button" onClick={async () => {
          try { await api("/api/patient/logout", "POST"); setSigned(false); setInvite(""); setNotice(""); setStatus(""); }
          catch (error) { setStatus(err(error)); }
        }}>Sign out</button>}
      </div>
    </header>
    {status && <p role="alert" className="rx-alert">{status}</p>}
    {checking ? <p>Loading workspace…</p> : !signed ? <form className="rx-panel rx-form" onSubmit={signIn}>
      <h2>{mode === "login" ? "Patient or caregiver sign-in" : "Create a fictional account"}</h2>
      <label>Account name<input required autoComplete="username" value={login} onChange={event => setLogin(event.target.value)} /></label>
      <label>Password<input type="password" required minLength={12} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={event => setPassword(event.target.value)} /></label>
      <div className="rx-actions"><button className="rx-primary" disabled={busy}>{mode === "login" ? "Sign in" : "Create account"}</button>
        <button type="button" disabled={busy} onClick={() => setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "Create an account" : "Use an existing account"}</button></div>
    </form> : <>
      <section className="rx-panel">
        <div className="rx-section-heading"><div><h2>Today’s medicines</h2><p>{plan ? `Plan ${plan.version} · ${today?.day ?? ""} · ${plan.timezone} · ${plan.medications.length} medicines` : "A reviewer must approve your prescription before a schedule appears."}</p></div>
          <button disabled={busy} onClick={() => void perform(async () => undefined)}>Refresh status</button></div>
        {notice && <p role="status" className="rx-notice">Reminder · {notice}</p>}
        {plan && !grouped.size && <p>No scheduled doses today.</p>}
        {[...grouped].map(([slot, doses]) => <div key={slot} className="rx-slot"><h3>{pretty(slot)}</h3><div className="rx-grid">
          {doses.map(dose => <DoseCard key={dose.id} dose={dose} zone={plan?.timezone} speak={speak} perform={perform} />)}
        </div></div>)}
        {plan && <div className="rx-grid">{(["weekly", "specific_dates", "prn"] as const).map(kind => {
          const meds = plan.medications.filter(med => med.frequency_type === kind);
          return meds.length ? <div key={kind}><h3>{{ weekly: "Weekly", specific_dates: "Specific dates", prn: "As needed" }[kind]}</h3>
            {meds.map(med => <p key={med.id}><strong>{med.medicine_name_as_written}</strong> · {strengthLabel(med)} · {quantity(med)}<br />
              {med.weekday || med.specific_dates.join(", ") || med.instructions_raw}</p>)}</div> : null;
        })}</div>}
      </section>
      <section className="rx-panel">
        <h2>Submit a fictional prescription</h2>
        <form className="rx-form" onSubmit={event => void upload(event)}>
          <label>Prescription file<input ref={file} type="file" accept=".pdf,.jpg,.jpeg,.png" /></label>
          <label>Or paste prescription text<textarea value={sample} onChange={event => setSample(event.target.value)} rows={3} /></label>
          <button type="button" onClick={() => { if (file.current) file.current.value = ""; setSample("Fictional Arbor | 100 mg | tablet | 1 tablet | OD 20:00 PC\nFictional Birch | 50 mg | capsule | 1 capsule | PRN as written by the fictional reviewer"); }}>Fill a sample prescription</button>
          <label className="rx-check"><input type="checkbox" checked={synthetic} onChange={event => setSynthetic(event.target.checked)} /> This is fictional and contains no real patient information.</label>
          <button className="rx-primary" disabled={busy || !synthetic}>Upload and transcribe</button>
        </form>
        {!!drafts.length && <ul>{drafts.map(draft => <li key={draft.id}>{new Date(draft.created_at * 1000).toLocaleDateString()} · {
          draft.draft ? `${draft.draft.medications.length} medicines · ${draft.engine}` : "Awaiting extraction"
        } {draft.provider_message && <small> · {draft.provider_message}</small>}
          {!draft.draft && <button disabled={busy} onClick={() => void perform(() => api("/api/prescriptions/" + draft.id + "/extract", "POST"))}>Transcribe</button>}</li>)}</ul>}
      </section>
      {progress && <Metrics data={progress} />}
      <section className="rx-panel rx-grid">
        <div className="rx-form"><h2>Reminders and audio</h2>
          <label>Speech voice<select value={language} onChange={event => setLanguage(event.target.value)}><option value="en">English</option><option value="ta-IN">Tamil voice</option></select></label>
          <label>Minutes before a dose<input type="number" min={0} max={120} value={pref.lead_minutes} onChange={event => setPref({ ...pref, lead_minutes: Number(event.target.value) })} /></label>
          <label className="rx-check"><input type="checkbox" checked={pref.enabled} onChange={event => setPref({ ...pref, enabled: event.target.checked })} /> Enable dose reminders</label>
          <button disabled={busy} onClick={() => void perform(async () => {
            if (pref.enabled && "Notification" in window && Notification.permission === "default") await Notification.requestPermission();
            await api("/api/reminders/preferences", "POST", pref);
          })}>Save reminder settings</button>
        </div>
        <div className="rx-form"><h2>Caregiver access</h2>
          <button disabled={busy} onClick={() => void perform(async () => setInvite((await api<{ code: string }>("/api/caregiver/invite", "POST")).code))}>Create a read-only invitation</button>
          {invite && <p className="rx-code" role="status">Share this one-hour code privately<br /><code>{invite}</code></p>}
          <button disabled={busy} onClick={() => void perform(async () => { await api("/api/caregiver/access", "DELETE"); setInvite(""); })}>Revoke access</button>
          <label>Invitation code<input value={code} onChange={event => setCode(event.target.value)} /></label>
          <button disabled={busy || !code} onClick={() => void perform(async () => { await api("/api/caregiver/accept", "POST", { code }); setCode(""); })}>Accept read-only invitation</button>
        </div>
      </section>
      {overviews.map((overview, index) => <div key={overview.patient_id}><section className="rx-panel">
        <h2>Caregiver view {index + 1}</h2><p>Read-only schedule {overview.plan && `· Plan ${overview.plan.version}`}</p>
        <ul>{overview.doses.map(dose => <li key={dose.id}>{clock(dose.due, overview.plan?.timezone)} · {dose.medicine.medicine_name_as_written} · {quantity(dose.medicine)} · {pretty(dose.status)}</li>)}</ul>
      </section><Metrics data={overview.adherence} /></div>)}
    </>}
  </div>;
}

function split(value: string) {
  return value.split(",").map(part => part.trim()).filter(Boolean);
}

function MedicationForm({ med, index, change, remove }: { med: Med; index: number; change: (value: Med) => void; remove: () => void }) {
  const put = <K extends keyof Med>(key: K, value: Med[K]) => change({ ...med, [key]: value });
  const text = (key: keyof Med, label: string, type = "text") => <label key={key}>{label}<input type={type} value={String(med[key] ?? "")} onChange={event => put(key, event.target.value || undefined)} /></label>;
  const numeric = (key: "dose_quantity" | "duration_days" | "interval_days", label: string) => <label>{label}<input type="number"
    min={key === "dose_quantity" ? "0.000001" : "1"} step={key === "dose_quantity" ? "any" : "1"}
    value={med[key] ?? ""} onChange={event => put(key, event.target.value ? Number(event.target.value) : undefined)} /></label>;
  const list = (key: "clock_times" | "specific_dates" | "aliases", label: string) => <label>{label}
    <input defaultValue={med[key]?.join(", ") ?? ""} onChange={event => put(key, split(event.target.value))} /></label>;
  const select = (key: "frequency_type" | "meal_relation" | "weekday", label: string, options: string[], optional = false) => <label>{label}
    <select value={med[key] ?? ""} onChange={event => put(key, event.target.value || undefined)}>
      {optional && <option value="">Choose a weekday</option>}
      {options.map(option => <option value={option} key={option}>{pretty(option)}</option>)}
    </select></label>;
  return <fieldset className="rx-medication">
    <legend>Medicine {index + 1}</legend>
    <p>Source confidence {Math.round(med.confidence * 100)}%
      {med.uncertain_fields.length > 0 && " · Check " + med.uncertain_fields.map(pretty).join(", ")}</p>
    {med.field_confidence && <details><summary>Field confidence</summary><ul>
      {Object.entries(med.field_confidence).map(([key, value]) => <li key={key}>{pretty(key)} · {Math.round(value * 100)}%</li>)}
    </ul></details>}
    <div className="rx-grid">
      {text("medicine_name_as_written", "Name as written")}{text("generic_name", "Generic name")}
      {text("brand_name", "Brand name")}{list("aliases", "Verified aliases (comma separated)")}
      {text("strength", "Strength as printed")}{text("strength_unit", "Separate strength unit")}
      {text("dosage_form", "Dosage form")}{numeric("dose_quantity", "Quantity per dose")}
      {text("dose_unit", "Dose unit")}{select("frequency_type", "Frequency", features)}
      {select("meal_relation", "Food instruction", meals)}
      {med.frequency_type === "weekly" && select("weekday", "Weekday", days, true)}
      {med.frequency_type === "every_n_days" && numeric("interval_days", "Repeat every N days")}
      {med.frequency_type === "specific_dates" && list("specific_dates", "Specific dates (YYYY-MM-DD, comma separated)")}
      {text("start_date", "Start date", "date")}{text("end_date", "End date", "date")}
      {text("treatment_duration_raw", "Duration as written")}{numeric("duration_days", "Verified duration in days")}
      {med.frequency_type !== "prn" && list("clock_times", "Clock times (HH:MM, comma separated; same order as slots)")}
    </div>
    {med.frequency_type !== "prn" && <div className="rx-actions" aria-label="Timing slots">{slots.map(slot => <label className="rx-check" key={slot}>
      <input type="checkbox" checked={med.timing_slots.includes(slot)} onChange={event => put("timing_slots", event.target.checked ? [...med.timing_slots, slot] : med.timing_slots.filter(value => value !== slot))} />{pretty(slot)}</label>)}</div>}
    <label>Instructions as written<textarea rows={2} value={med.instructions_raw ?? ""} onChange={event => put("instructions_raw", event.target.value || undefined)} /></label>
    <div className="rx-actions">
      <label className="rx-check"><input type="checkbox" checked={!med.needs_review} onChange={event => put("needs_review", !event.target.checked)} /> Checked against the original</label>
      <button type="button" onClick={remove}>Remove medicine</button>
    </div>
  </fieldset>;
}

export function PrescriptionReview() {
  const [queue, setQueue] = useState<Draft[]>([]);
  const [reports, setReports] = useState<{ entity: string; created: number; result: Result }[]>([]);
  const [usage, setUsage] = useState<{ day: string; requests: number; fallback_operations: number }[]>([]);
  const [selected, select] = useState<Draft | null>(null);
  const [meds, setMeds] = useState<{ key: number; value: Med }[]>([]);
  const [zone, setZone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [slotClocks, setSlotClocks] = useState<Record<string, string>>({});
  const [verified, setVerified] = useState(false);
  const [locked, setLocked] = useState(false);
  const [message, setMessage] = useState("");
  const [started, setStarted] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nextKey = useRef(0);
  const refresh = async () => {
    const [records, nextReports, nextUsage] = await Promise.all([
      api<Draft[]>("/api/prescription-review"),
      api<typeof reports>("/api/prescription-review/reports"),
      api<typeof usage>("/api/prescription-review/usage"),
    ]);
    setQueue(records); setReports(nextReports); setUsage(nextUsage);
  };
  useEffect(() => {
    void api("/api/me").then(async () => {
      setAuthorized(true);
      await refresh();
    }).catch(() => undefined).finally(() => setStarted(true));
  }, []);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setLocked(true);
    setMessage("");
    try {
      await api("/api/admin/login", "POST", { email, password });
      setPassword("");
      setAuthorized(true);
      await refresh();
    } catch (error) {
      setMessage(err(error));
    } finally { setLocked(false); }
  }

  async function signOut() {
    try {
      await api("/api/logout", "POST");
      setAuthorized(false);
      setQueue([]);
      select(null);
      setMeds([]);
      setMessage("");
    } catch (error) {
      setMessage(err(error));
    }
  }
  const slotNames = [...new Set(meds.flatMap(({ value }) => value.clock_times.length ? [] : value.timing_slots))];
  async function approve(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setLocked(true);
    setMessage("");
    try {
      const plan = await api<Plan>("/api/plans/" + selected.id + "/approve", "POST", {
        revision: selected.revision, timezone: zone, verified, slot_clocks: slotClocks,
        medications: meds.map(({ value }) => ({ ...value, uncertain_fields: value.needs_review ? value.uncertain_fields : [] })),
      });
      select(null);
      setMeds([]);
      setMessage("Approved plan version " + plan.version);
      await refresh();
    } catch (error) {
      setMessage(err(error));
    } finally { setLocked(false); }
  }
  return <div id="prescription-review" className="rx-page">
    <header className="rx-heading"><div><p className="rx-kicker">Fictional rehearsal</p><h1>Prescription review</h1></div>
      <div className="rx-actions"><a href="#prescriptions">Patient workspace</a>
        {authorized && <><button onClick={() => void refresh().then(() => setMessage("")).catch(error => setMessage(err(error)))}>Refresh queue</button>
          <button onClick={() => void signOut()}>Sign out</button></>}</div>
    </header>
    {message && <p role="status" className="rx-alert">{message}</p>}
    {!started ? <p>Loading workspace…</p> : !authorized ? <form className="rx-panel rx-form" onSubmit={event => void signIn(event)}>
      <h2>Reviewer sign-in</h2>
      <label>Administrator email<input type="email" required autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} /></label>
      <label>Password<input type="password" required autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} /></label>
      <button className="rx-primary" disabled={locked}>Sign in</button>
    </form> : <>
    <section className="rx-panel"><h2>Transcribed prescriptions</h2>
      {!queue.length && <p>No prescriptions to review. Sign in to the staff workspace and refresh after a patient submits one.</p>}
      <div className="rx-actions">{queue.map(draft => <button key={draft.id} aria-pressed={selected?.id === draft.id} onClick={() => {
        select(draft); setMeds(draft.draft?.medications.map(value => ({ key: nextKey.current++, value })) ?? []);
        setVerified(false); setSlotClocks({}); setMessage("");
      }}>{draft.id.slice(0, 8)} · {new Date(draft.created_at * 1000).toLocaleDateString()}</button>)}</div>
    </section>
    {selected && <section className="rx-panel">
      <div className="rx-section-heading"><div><h2>Verify original and transcription</h2><p>{selected.engine}</p></div>
        {selected.source_available && <a href={"/api/prescription-review/" + selected.id + "/source"} target="_blank" rel="noreferrer">Open original prescription ↗</a>}</div>
      {selected.draft?.prescriber_notes_raw && <details><summary>Source text or prescriber notes</summary><p className="rx-raw">{selected.draft.prescriber_notes_raw}</p></details>}
      <form className="rx-form" onSubmit={event => void approve(event)}>
        <label>Patient time zone<input value={zone} required onChange={event => setZone(event.target.value)} /></label>
        {meds.map(({ key, value }, index) => <MedicationForm key={key} index={index} med={value}
          change={next => setMeds(meds.map(entry => entry.key === key ? { key, value: next } : entry))}
          remove={() => setMeds(meds.filter(entry => entry.key !== key))} />)}
        <button type="button" onClick={() => setMeds([...meds, { key: nextKey.current++, value: emptyMed() }])}>Add a medicine from the original</button>
        {!!slotNames.length && <div className="rx-grid">{slotNames.map(slot => <label key={slot}>{pretty(slot)} confirmed clock<input
          type="time" required value={slotClocks[slot] ?? ""} onChange={event => setSlotClocks({ ...slotClocks, [slot]: event.target.value })} /></label>)}</div>}
        <label className="rx-check"><input type="checkbox" checked={verified} onChange={event => setVerified(event.target.checked)} /> I reviewed every medicine, resolved ambiguous instructions, and confirmed the schedule from the original fictional prescription.</label>
        <button className="rx-primary" disabled={!verified || !meds.length || locked || meds.some(entry => entry.value.needs_review)}>Approve plan version</button>
      </form>
    </section>}
    <div className="rx-grid">
      <section className="rx-panel"><h2>Reported scans</h2>{reports.length ? <ul>{reports.map(report => <li key={report.entity + report.created}>
        {new Date(report.created * 1000).toLocaleString()} · {reasons[report.result.reason_code]}</li>)}</ul> : <p>No reported scans.</p>}</section>
      <section className="rx-panel"><h2>Gemini usage</h2>{usage.length ? <ul>{usage.map(day => <li key={day.day}>
        {day.day} · {day.requests} requests · {day.fallback_operations} fallback operations</li>)}</ul> : <p>No Gemini requests recorded.</p>}</section>
    </div>
    </>}
  </div>;
}

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { api, err } from "./api";
import "./pharmacy.css";

type Med = {
  id?: string; medicine_name_as_written?: string; generic_name?: string; brand_name?: string;
  strength?: string; strength_unit?: string; dosage_form?: string; dose_quantity?: number; dose_unit?: string;
  frequency_type: string; timing_slots: string[]; clock_times: string[]; meal_relation: string;
  weekday?: string; interval_days?: number; specific_dates: string[]; start_date?: string; end_date?: string;
  treatment_duration_raw?: string; duration_days?: number; instructions_raw?: string; aliases?: string[];
  schedule?: { time: string; slot: string }[];
  uncertain_fields: string[]; field_confidence?: Record<string, number>; needs_review: boolean; confidence: number;
};
type Draft = {
  id: string; patient: string; revision: number; created_at: number; source_type: string; source_available: boolean;
  approved: boolean; engine: string | null; provider_message: string | null;
  draft: { medications: Med[]; readable: boolean; prescriber_notes_raw: string | null } | null;
};
type Plan = { id: string; version: number; timezone: string; approved_at: number; medications: Med[] };
type Dose = {
  id: string; slot: string; day: string; due: number; medicine: Med; status: string; actual: number | null;
};
type Totals = { scheduled: number; eligible: number; taken: number; partial: number; pending: number; missed: number; skipped: number; percentage: number | null };
type Progress = { summary: Totals; streak: number };
type Stats = {
  prescriptions: number; awaiting_review: number; approved_plans: number; patients: number; reported_scans: number;
  outcomes: Record<string, number>;
  activity: Record<string, { received: number; confirmed: number; scans: number }>;
  audit: { id: number; patient: string; entity: string; event: string; data: Record<string, unknown>; created: number }[];
};
type CatalogueEntry = {
  name: string; generic_name?: string | null; brand_name?: string | null; strength?: string | null;
  dosage_form?: string | null; prescriptions: number; plans: number; local?: boolean;
};
type Safety = {
  patient_id: string; prescription_id: string; approved: boolean; plan: Plan | null;
  adherence: Progress | null; today: { day: string; doses: Dose[] }; prescriptions: Draft[];
};
type Screen = "dashboard" | "queue" | "review" | "approval" | "catalogue" | "safety" | "reports";

const features = ["once_daily", "twice_daily", "three_times_daily", "four_times_daily", "meal_based", "weekly", "every_n_days", "specific_dates", "prn", "unclear"];
const meals = ["not_specified", "before_food", "after_food", "with_food", "empty_stomach"];
const slots = ["breakfast", "lunch", "dinner", "bedtime", "morning", "afternoon", "evening", "night"];
const dailyCount: Record<string, number> = { once_daily: 1, twice_daily: 2, three_times_daily: 3, four_times_daily: 4 };
const pretty = (value: string) => value.replaceAll("_", " ");
const dec = (text: string) => text.split(",").map((part) => part.trim()).filter(Boolean);
const when = (sec: number) => new Date(sec * 1000).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const clock = (sec: number, zone?: string) => new Date(sec * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: zone });
const short = (id: string) => id.slice(0, 8);
const strengthLabel = (med: Med) => /^\d+(?:[.,]\d+)?$/.test(med.strength ?? "") ? [med.strength, med.strength_unit].filter(Boolean).join(" ") : med.strength;
const quantityLabel = (med: Med) => [med.dose_quantity, med.dose_unit].filter(Boolean).join(" ");
const cleanMed = (med: Med): Med => ({ ...med, uncertain_fields: med.needs_review ? med.uncertain_fields : [], clock_times: med.clock_times ?? [], timing_slots: med.timing_slots ?? [], specific_dates: med.specific_dates ?? [], aliases: med.aliases ?? [] });
const nav: [Screen, string, string][] = [
  ["dashboard", "◫", "Dashboard"],
  ["queue", "≡", "Prescription queue"],
  ["review", "✓", "Prescription review"],
  ["approval", "✍", "Plan approval"],
  ["catalogue", "▤", "Medicine database"],
  ["safety", "⊕", "Patient safety profile"],
  ["reports", "◉", "Reports & audit"],
];
const titles: Record<Screen, [string, string]> = {
  dashboard: ["Safety overview", "Confirmation, review and plan status across the clinic."],
  queue: ["Prescription queue", "Transcribed prescriptions that wait for a pharmacist."],
  review: ["Prescription review", "Compare the original document with the structured extraction."],
  approval: ["Plan approval", "Every checkpoint must pass before a plan is released to the patient."],
  catalogue: ["Medicine database", "Medicines seen in this clinic's extracted and reviewed prescriptions."],
  safety: ["Patient safety profile", "Active plan, schedule and 30-day confirmation record for one patient."],
  reports: ["Reports & audit", "Clinic totals, outcome split and the immutable audit trail."],
};

function SignIn({ onDone }: { onDone: () => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      await api("/api/admin/login", "POST", { email, password });
      setPassword("");
      await onDone();
    } catch (error) { setMessage(err(error)); }
    finally { setBusy(false); }
  }
  return <div className="ph-signin">
    <div className="ph-brandpane">
      <div>
        <small>Dose Rehearsal · Tech Phantoms</small>
        <h1>Pharmacy access.</h1>
        <p>A fictional training workspace. Review prescriptions, approve plans and follow confirmed doses. No real patient data.</p>
      </div>
      <small>Secure staff entry · Fictional training case</small>
    </div>
    <div className="ph-formpane">
      <p className="ph-kicker">Pharmacist workspace · 37</p>
      <h1>Sign in</h1>
      <p className="ph-sub">Use the administrator email and password from your local <span className="ph-mono">.env</span> file.</p>
      {message && <p role="alert" className="ph-alert bad">{message}</p>}
      <form onSubmit={(event) => void submit(event)}>
        <label>Work email<input type="email" required autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <button className="ph-btn" disabled={busy}>{busy ? "Signing in…" : "Open workspace"}</button>
      </form>
    </div>
  </div>;
}

function ActivityChart({ stats }: { stats: Stats }) {
  const days = useMemo(() => {
    const out: { day: string; label: string; received: number; confirmed: number }[] = [];
    const base = new Date();
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() - i));
      const key = d.toISOString().slice(0, 10);
      const row = stats.activity[key];
      out.push({ day: key, label: key.slice(8), received: row?.received ?? 0, confirmed: row?.confirmed ?? 0 });
    }
    return out;
  }, [stats]);
  const max = Math.max(1, ...days.map((d) => Math.max(d.received, d.confirmed)));
  return <div>
    <div className="ph-bars" role="img" aria-label="Received prescriptions and confirmed doses over the last 14 days">
      {days.map((d) => <div className="col" key={d.day} title={`${d.day} · ${d.received} received · ${d.confirmed} confirmed`}>
        {d.received > 0 && <i className="b" style={{ height: `${Math.max(6, (d.received / max) * 100)}%` }} />}
        {d.confirmed > 0 && <i style={{ height: `${Math.max(6, (d.confirmed / max) * 100)}%` }} />}
      </div>)}
    </div>
    <div className="ph-bars-x">{days.map((d) => <span key={d.day}>{d.label}</span>)}</div>
    <div className="ph-legend" style={{ marginTop: "0.6rem" }}>
      <span><i style={{ background: "var(--ph-green)" }} />Confirmed doses</span>
      <span><i style={{ background: "var(--ph-gold)" }} />Received prescriptions</span>
    </div>
  </div>;
}

function StatusPill({ draft }: { draft: Draft }) {
  if (draft.approved) return <span className="ph-pill ok">Approved</span>;
  if (!draft.draft) return <span className="ph-pill warn">Awaiting transcription</span>;
  return <span className="ph-pill warn">Awaiting review</span>;
}

export default function Pharmacy({ initial = "dashboard" }: { initial?: "dashboard" | "review" }) {
  const [me, setMe] = useState<{ email: string; name: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [screen, setScreen] = useState<Screen>(initial === "review" ? "review" : "dashboard");
  const [stats, setStats] = useState<Stats | null>(null);
  const [queue, setQueue] = useState<Draft[]>([]);
  const [catalogue, setCatalogue] = useState<CatalogueEntry[]>([]);
  const [selected, setSelected] = useState<Draft | null>(null);
  const [meds, setMeds] = useState<{ key: number; value: Med }[]>([]);
  const [zone, setZone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  const [slotClocks, setSlotClocks] = useState<Record<string, string>>({});
  const [verified, setVerified] = useState(false);
  const [tzConfirmed, setTzConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const nextKey = useRef(0);

  async function refresh() {
    const [nextStats, nextQueue, nextCatalogue] = await Promise.all([
      api<Stats>("/api/prescription-review/stats"),
      api<Draft[]>("/api/prescription-review"),
      api<CatalogueEntry[]>("/api/prescription-review/catalogue"),
    ]);
    setStats(nextStats); setQueue(nextQueue); setCatalogue(nextCatalogue);
  }
  async function init() {
    setChecking(true);
    try {
      const profile = await api<{ email: string; name: string }>("/api/me");
      setMe(profile);
      await refresh();
    } catch { setMe(null); }
    finally { setChecking(false); }
  }
  useEffect(() => { void init(); }, []);

  function openDraft(draft: Draft) {
    setSelected(draft);
    setMeds(draft.draft?.medications.map((value) => ({ key: nextKey.current++, value: { ...value } })) ?? []);
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    setSlotClocks({});
    setVerified(false); setTzConfirmed(false);
    setProblem(""); setMessage("");
  }
  function patchMed(key: number, change: (med: Med) => Med) {
    setMeds((list) => list.map((entry) => entry.key === key ? { key, value: change(entry.value) } : entry));
  }
  async function signOut() {
    try { await api("/api/logout", "POST"); } catch { /* ignore */ }
    setMe(null); setQueue([]); setStats(null); setSelected(null); setMeds([]); setMessage(""); setProblem("");
  }
  async function reload() {
    try { setProblem(""); await refresh(); } catch (error) { setProblem(err(error)); }
  }

  const slotNames = [...new Set(meds.flatMap(({ value }) => value.clock_times?.length ? [] : value.timing_slots ?? []))];
  const checkpoints = useMemo(() => {
    const flags = meds.length > 0 && meds.every(({ value }) => !value.needs_review && (value.uncertain_fields ?? []).length === 0);
    const core = meds.length > 0 && meds.every(({ value }) => Boolean(value.medicine_name_as_written && value.strength && value.dosage_form && value.dose_quantity && value.dose_unit)
      && (!/^[\d.,]+$/.test(value.strength ?? "") || Boolean(value.strength_unit)));
    const schedule = meds.length > 0 && meds.every(({ value }) => {
      if (value.frequency_type === "unclear") return false;
      if (value.frequency_type === "prn") return Boolean(value.instructions_raw);
      const clocks = value.clock_times ?? [];
      const labels = value.timing_slots ?? [];
      if (labels.length && !clocks.length) return labels.every((slot) => Boolean(slotClocks[slot]));
      const needed = dailyCount[value.frequency_type];
      return needed ? clocks.length === needed : clocks.length > 0 || labels.length > 0;
    });
    return [
      { label: "Review flags resolved", detail: "Every medicine is checked against the original document.", pass: flags },
      { label: "Core fields verified", detail: "Name, strength, dosage form, dose quantity and dose unit are complete.", pass: core },
      { label: "Schedule confirmed", detail: "Frequency, clock times and named timing slots are complete.", pass: schedule },
      { label: "Time zone confirmed", detail: zone.trim().length > 0 && tzConfirmed, pass: zone.trim().length > 0 && tzConfirmed },
      { label: "Pharmacist sign-off", detail: "You compared the extraction with the source and verified every field.", pass: verified },
    ];
  }, [meds, slotClocks, zone, tzConfirmed, verified]);
  const ready = checkpoints.every((item) => item.pass);

  async function approve() {
    if (!selected || !ready) return;
    setBusy(true); setProblem(""); setMessage("");
    try {
      const plan = await api<Plan>(`/api/plans/${selected.id}/approve`, "POST", {
        revision: selected.revision, timezone: zone.trim(), verified: true, slot_clocks: slotClocks,
        medications: meds.map(({ value }) => cleanMed(value)),
      });
      setMessage(`Approved plan version ${plan.version} for patient ${short(selected.patient)}.`);
      setSelected(null); setMeds([]);
      await refresh();
      setScreen("queue");
    } catch (error) { setProblem(err(error)); }
    finally { setBusy(false); }
  }

  if (checking) return <div className="ph-signin"><div className="ph-formpane"><p>Loading workspace…</p></div></div>;
  if (!me) return <SignIn onDone={init} />;

  const [title, blurb] = titles[screen];
  return <div className="ph-app">
    <aside className="ph-side">
      <a className="ph-logo" href="#counter" onClick={(event) => { event.preventDefault(); setScreen("dashboard"); }}>
        <span>+</span><div><b>Dose Rehearsal</b><small>Pharmacist workspace</small></div>
      </a>
      <nav className="ph-nav" aria-label="Pharmacist workspace">
        {nav.map(([id, icon, label]) => <button key={id} type="button" aria-current={screen === id ? "page" : undefined}
          onClick={() => { setScreen(id); setProblem(""); }}><span aria-hidden="true">{icon}</span>{label}</button>)}
      </nav>
      <div className="ph-side-foot">
        <span>Signed in as<br /><b>{me.email}</b></span>
        <button type="button" onClick={() => void reload()}>↻ Refresh data</button>
        <button type="button" onClick={() => void signOut()}>Sign out</button>
      </div>
    </aside>
    <main className="ph-main">
      <header className="ph-top">
        <div><p className="ph-kicker">Pharmacist workspace · Fictional training case</p><h1>{title}</h1><p className="ph-sub">{blurb}</p></div>
        <a className="ph-btn ghost sm" href="#home">Patient story ↗</a>
      </header>
      {message && <p role="status" className="ph-alert">{message}</p>}
      {problem && <p role="alert" className="ph-alert bad">{problem}</p>}

      {screen === "dashboard" && stats && <>
        <div className="ph-kpis">
          <div className="ph-kpi"><span>Awaiting review</span><b>{stats.awaiting_review}</b><small>Transcribed, no plan yet</small></div>
          <div className="ph-kpi"><span>Approved plans</span><b>{stats.approved_plans}</b><small>Across {stats.patients} patients</small></div>
          <div className="ph-kpi"><span>Reported scans</span><b>{stats.reported_scans}</b><small>Sent for pharmacist check</small></div>
          <div className="ph-kpi"><span>Confirmed doses</span><b>{(stats.outcomes.taken ?? 0) + (stats.outcomes.partial ?? 0)}</b><small>{stats.outcomes.partial ? `${stats.outcomes.partial} partial · ` : ""}{stats.outcomes.skipped ?? 0} skipped</small></div>
        </div>
        <div className="ph-grid ph-2">
          <section className="ph-card">
            <div className="ph-row between"><h2>Confirmation activity</h2><span className="ph-pill">Last 14 days</span></div>
            <ActivityChart stats={stats} />
          </section>
          <section className="ph-card">
            <h2>Queue snapshot</h2>
            {queue.length === 0 ? <p className="ph-empty">No transcribed prescriptions yet. Submit one from the patient workspace.</p> :
              <table className="ph-table"><thead><tr><th>Patient</th><th>Received</th><th>Status</th><th /></tr></thead>
                <tbody>{queue.slice(0, 5).map((draft) => <tr key={draft.id} className="ph-click" onClick={() => { openDraft(draft); setScreen("review"); }}>
                  <td><span className="ph-mono">{short(draft.patient)}</span></td><td>{when(draft.created_at)}</td>
                  <td><StatusPill draft={draft} /></td><td style={{ textAlign: "right" }}>Open →</td>
                </tr>)}</tbody></table>}
            <div className="ph-row"><button className="ph-btn" type="button" onClick={() => setScreen("queue")}>Open full queue</button></div>
          </section>
        </div>
        <section className="ph-card">
          <h2>How the safety flow runs</h2>
          <div className="ph-steps">
            <div className="ph-step"><b>1</b><span><strong>Patient uploads</strong> a fictional prescription and the service transcribes it.</span></div>
            <div className="ph-step"><b>2</b><span><strong>Pharmacist reviews</strong> the original beside the extracted fields and resolves every flag.</span></div>
            <div className="ph-step"><b>3</b><span><strong>Plan approval gate</strong> releases the reviewed schedule to the patient.</span></div>
            <div className="ph-step"><b>4</b><span><strong>Patient scans</strong> the package in the dose window; a match unlocks the quantity confirmation.</span></div>
          </div>
        </section>
      </>}

      {screen === "queue" && <QueueView queue={queue} onOpen={(draft) => { openDraft(draft); setScreen("review"); }}
        onSafety={(draft) => { openDraft(draft); setScreen("safety"); }} />}

      {screen === "review" && (selected ?
        <div className="ph-workbench">
          <section className="ph-card ph-source">
            <div className="ph-row between"><h2>Original document</h2><a className="ph-btn ghost sm" href={`/api/prescription-review/${selected.id}/source`} target="_blank" rel="noreferrer">Open ↗</a></div>
            <p className="ph-sub">Patient <span className="ph-mono">{short(selected.patient)}</span> · submitted {when(selected.created_at)} · {selected.source_type.toUpperCase()}</p>
            {selected.source_available ? <iframe title="Original prescription" src={`/api/prescription-review/${selected.id}/source`} /> :
              <p className="ph-empty">The original document expired after 30 days.</p>}
            {selected.draft?.prescriber_notes_raw && <div><h3>Prescriber notes</h3><p className="ph-mono" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{selected.draft.prescriber_notes_raw}</p></div>}
            {selected.provider_message && <p className="ph-alert">Transcription note: {selected.provider_message}</p>}
          </section>
          <section className="ph-card">
            <div className="ph-row between"><div><h2>Structured extraction</h2><p className="ph-sub">Engine: {selected.engine ?? "not transcribed"} · {meds.length} medicine{meds.length === 1 ? "" : "s"}</p></div></div>
            <label className="ph-field">Patient time zone<input value={zone} required onChange={(event) => { setZone(event.target.value); setTzConfirmed(false); }} /></label>
            <label className="ph-check"><input type="checkbox" checked={tzConfirmed} onChange={(event) => setTzConfirmed(event.target.checked)} /> I confirm this time zone for the patient schedule.</label>
            {meds.map(({ key, value }, index) => <MedForm key={key} index={index} med={value} slotClocks={slotClocks}
              change={(next) => patchMed(key, () => next)} remove={() => setMeds((list) => list.filter((entry) => entry.key !== key))} />)}
            <div className="ph-row">
              <button className="ph-btn" type="button" onClick={() => setMeds([...meds, { key: nextKey.current++, value: { frequency_type: "unclear", timing_slots: [], clock_times: [], specific_dates: [], aliases: [], meal_relation: "not_specified", uncertain_fields: [], needs_review: true, confidence: 0 } }])}>+ Add a medicine from the original</button>
              <button className="ph-btn ghost" type="button" onClick={() => openDraft(selected)}>Reset changes</button>
            </div>
            {!!slotNames.length && <div className="ph-fields">{slotNames.map((slot) => <label className="ph-field" key={slot}>{pretty(slot)} confirmed clock
              <input type="time" required value={slotClocks[slot] ?? ""} onChange={(event) => setSlotClocks({ ...slotClocks, [slot]: event.target.value })} /></label>)}</div>}
            <label className="ph-check"><input type="checkbox" checked={verified} onChange={(event) => setVerified(event.target.checked)} /> I compared every medicine with the original fictional prescription.</label>
            <div className="ph-row between">
              <span className="ph-pill">{checkpoints.filter((item) => item.pass).length} of {checkpoints.length} checkpoints pass</span>
              <button className="ph-btn primary" type="button" onClick={() => { setProblem(""); setScreen("approval"); }}>{ready ? "Go to approval gate →" : "Go to checkpoints →"}</button>
            </div>
          </section>
        </div> :
        <section className="ph-card"><p className="ph-empty">Select a prescription from the queue to compare it with its extraction.</p>
          <div className="ph-row"><button className="ph-btn primary" type="button" onClick={() => setScreen("queue")}>Open prescription queue</button></div></section>)}

      {screen === "approval" && (selected ?
        <div className="ph-grid ph-2">
          <section className="ph-card">
            <h2>Ready-for-approval summary</h2>
            <p className="ph-sub">Patient <span className="ph-mono">{short(selected.patient)}</span> · prescription <span className="ph-mono">{short(selected.id)}</span> · draft revision {selected.revision}</p>
            <div className="ph-trend">
              <div><span>Medicines</span><b>{meds.length}</b></div>
              <div><span>Flags resolved</span><b>{meds.filter(({ value }) => !value.needs_review).length}/{meds.length}</b></div>
              <div><span>Time zone</span><b style={{ fontSize: "1.05rem", fontFamily: "inherit" }}>{zone}</b></div>
            </div>
            <table className="ph-table"><thead><tr><th>Medicine</th><th>Strength</th><th>Dose</th><th>Times</th></tr></thead>
              <tbody>{meds.map(({ key, value }) => <tr key={key}><td>{value.medicine_name_as_written || "—"}</td><td>{strengthLabel(value) || "—"}</td>
                <td>{quantityLabel(value) || "—"}</td><td>{(value.clock_times ?? []).join(", ") || (value.timing_slots ?? []).map((slot) => slotClocks[slot] ?? slot).join(", ") || "—"}</td></tr>)}</tbody></table>
            <div className="ph-row"><button className="ph-btn ghost" type="button" onClick={() => setScreen("review")}>← Back to review</button></div>
          </section>
          <section className="ph-card">
            <h2>Approval gate</h2>
            <div className="ph-checks">{checkpoints.map((item) => <div key={item.label} className={"ph-check-row " + (item.pass ? "pass" : "fail")}>
              <span aria-hidden="true">{item.pass ? "✓" : "○"}</span><span><strong>{item.label}</strong><br /><small>{item.detail}</small></span><i>{item.pass ? "Pass" : "Open"}</i>
            </div>)}</div>
            <p className="ph-sub">Approval releases this reviewed schedule to the patient and closes the previous plan version. The action stays locked until all five checkpoints pass.</p>
            <div className="ph-row">
              <button className="ph-btn primary" type="button" disabled={!ready || busy} onClick={() => void approve()}>{busy ? "Approving…" : "Approve plan version"}</button>
              <button className="ph-btn" type="button" onClick={() => { setMeds([]); setSelected(null); setScreen("queue"); }}>Cancel</button>
            </div>
          </section>
        </div> :
        <section className="ph-card"><p className="ph-empty">No prescription is open. Select one in the queue first.</p>
          <div className="ph-row"><button className="ph-btn primary" type="button" onClick={() => setScreen("queue")}>Open prescription queue</button></div></section>)}

      {screen === "catalogue" && <CatalogueView catalogue={catalogue} />}

      {screen === "safety" && <SafetyView queue={queue} selectedId={selected?.id ?? null} />}

      {screen === "reports" && stats && <ReportsView stats={stats} />}
    </main>
  </div>;
}

function QueueView({ queue, onOpen, onSafety }: { queue: Draft[]; onOpen: (draft: Draft) => void; onSafety: (draft: Draft) => void }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "awaiting" | "approved">("all");
  const rows = queue.filter((draft) => {
    const status = draft.approved ? "approved" : "awaiting";
    if (filter !== "all" && status !== filter) return false;
    const text = [draft.id, draft.patient, draft.engine ?? "", draft.draft?.medications.map((med) => med.medicine_name_as_written).join(" ")].join(" ").toLowerCase();
    return text.includes(query.trim().toLowerCase());
  });
  return <section className="ph-card">
    <div className="ph-row between">
      <label className="ph-search">⌕<input aria-label="Search prescriptions" placeholder="Search patient, medicine or ID" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <div className="ph-row" role="group" aria-label="Filter prescriptions">
        {([["all", "All"], ["awaiting", "Awaiting review"], ["approved", "Approved"]] as const).map(([id, label]) =>
          <button key={id} className="ph-btn sm" type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
      </div>
    </div>
    {rows.length === 0 ? <p className="ph-empty">{queue.length === 0 ? "No prescriptions in the queue. A patient can submit one in the patient workspace." : "No prescription matches this search."}</p> :
      <table className="ph-table">
        <thead><tr><th>Prescription</th><th>Patient</th><th>Received</th><th>Medicines</th><th>Engine</th><th>Status</th><th /></tr></thead>
        <tbody>{rows.map((draft) => <tr key={draft.id} className="ph-click" onClick={() => onOpen(draft)}>
          <td><span className="ph-mono">{short(draft.id)}</span></td>
          <td><span className="ph-mono">{short(draft.patient)}</span></td>
          <td>{when(draft.created_at)}</td>
          <td>{draft.draft?.medications.length ?? 0}</td>
          <td>{draft.engine ?? "—"}</td>
          <td><StatusPill draft={draft} /></td>
          <td style={{ textAlign: "right" }}><button className="ph-btn sm ghost" type="button" onClick={(event) => { event.stopPropagation(); onSafety(draft); }}>Safety profile</button></td>
        </tr>)}</tbody>
      </table>}
  </section>;
}

function MedForm({ med, index, change, remove, slotClocks }: {
  med: Med; index: number; change: (next: Med) => void; remove: () => void; slotClocks: Record<string, string>;
}) {
  const put = <K extends keyof Med>(key: K, value: Med[K]) => change({ ...med, [key]: value });
  const text = (key: keyof Med, label: string) => <label className="ph-field" key={key}>{label}
    <input value={String(med[key] ?? "")} onChange={(event) => put(key, (event.target.value || undefined) as Med[typeof key])} /></label>;
  return <fieldset className="ph-med">
    <legend>Medicine {index + 1} · {med.needs_review ? "Needs review" : "Checked"}</legend>
    <p className="ph-sub">Source confidence {Math.round((med.confidence ?? 0) * 100)}%{med.uncertain_fields?.length ? " · Check " + med.uncertain_fields.map(pretty).join(", ") : ""}</p>
    <div className="ph-fields">
      {text("medicine_name_as_written", "Name as written")}{text("generic_name", "Generic name")}{text("brand_name", "Brand name")}
      {text("strength", "Strength as printed")}{text("strength_unit", "Strength unit")}{text("dosage_form", "Dosage form")}
      <label className="ph-field">Dose quantity<input type="number" min="0.000001" step="any" value={med.dose_quantity ?? ""} onChange={(event) => put("dose_quantity", event.target.value ? Number(event.target.value) : undefined)} /></label>
      {text("dose_unit", "Dose unit")}
      <label className="ph-field">Frequency<select value={med.frequency_type} onChange={(event) => put("frequency_type", event.target.value)}>
        {features.map((option) => <option value={option} key={option}>{pretty(option)}</option>)}</select></label>
      <label className="ph-field">Food instruction<select value={med.meal_relation} onChange={(event) => put("meal_relation", event.target.value)}>
        {meals.map((option) => <option value={option} key={option}>{pretty(option)}</option>)}</select></label>
      {text("start_date", "Start date")}{text("end_date", "End date")}
    </div>
    {med.frequency_type !== "prn" && <div>
      <span className="ph-kicker">Timing slots</span>
      <div className="ph-slots">{slots.map((slot) => <label className="ph-check" key={slot}>
        <input type="checkbox" checked={(med.timing_slots ?? []).includes(slot)} onChange={(event) => put("timing_slots", event.target.checked ? [...(med.timing_slots ?? []), slot] : (med.timing_slots ?? []).filter((value) => value !== slot))} />{pretty(slot)}</label>)}
      </div>
    </div>}
    {med.frequency_type !== "prn" && <label className="ph-field">Clock times (HH:MM, comma separated; same order as slots)
      <input defaultValue={(med.clock_times ?? []).join(", ")} onChange={(event) => put("clock_times", dec(event.target.value))} /></label>}
    <label className="ph-field">Instructions as written<textarea rows={2} value={med.instructions_raw ?? ""} onChange={(event) => put("instructions_raw", event.target.value || undefined)} /></label>
    {!!(med.timing_slots ?? []).length && !(med.clock_times ?? []).length && <p className="ph-sub">Slot times come from the confirmed clocks: {(med.timing_slots ?? []).map((slot) => `${pretty(slot)} ${slotClocks[slot] ?? "—"}`).join(" · ")}</p>}
    <div className="ph-row between">
      <label className="ph-check"><input type="checkbox" checked={!med.needs_review} onChange={(event) => put("needs_review", !event.target.checked)} /> Checked against the original</label>
      <button className="ph-btn sm ghost" type="button" onClick={remove}>Remove medicine</button>
    </div>
  </fieldset>;
}

function CatalogueView({ catalogue }: { catalogue: CatalogueEntry[] }) {
  const [query, setQuery] = useState("");
  const [local, setLocal] = useState<CatalogueEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem("dose.reference.v1") ?? "[]"); } catch { return []; }
  });
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [strength, setStrength] = useState("");
  const [form, setForm] = useState("");
  const all = [...local.map((entry) => ({ ...entry, local: true })), ...catalogue];
  const rows = all.filter((entry) => [entry.name, entry.generic_name, entry.brand_name, entry.strength, entry.dosage_form].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  function addEntry(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const next = [{ name: name.trim(), strength: strength.trim() || null, dosage_form: form.trim() || null, prescriptions: 0, plans: 0 }, ...local];
    setLocal(next);
    localStorage.setItem("dose.reference.v1", JSON.stringify(next));
    setName(""); setStrength(""); setForm(""); setAdding(false);
  }
  return <section className="ph-card">
    <div className="ph-row between">
      <label className="ph-search">⌕<input aria-label="Search medicines" placeholder="Search medicine, strength or form" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <button className="ph-btn primary" type="button" onClick={() => setAdding(!adding)}>{adding ? "Close" : "+ Add new"}</button>
    </div>
    {adding && <form className="ph-card" onSubmit={addEntry}>
      <p className="ph-sub">New entries go into a local reference list on this browser. Prescription medicines enter the clinic catalogue when a reviewer approves a plan.</p>
      <div className="ph-fields">
        <label className="ph-field">Medicine name<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="ph-field">Strength<input value={strength} onChange={(event) => setStrength(event.target.value)} /></label>
        <label className="ph-field">Dosage form<input value={form} onChange={(event) => setForm(event.target.value)} /></label>
      </div>
      <div className="ph-row"><button className="ph-btn primary" type="submit">Save reference entry</button></div>
    </form>}
    {rows.length === 0 ? <p className="ph-empty">No medicine matches yet. The catalogue fills from extracted and reviewed prescriptions.</p> :
      <table className="ph-table">
        <thead><tr><th>Medicine</th><th>Generic</th><th>Brand</th><th>Strength</th><th>Form</th><th>Seen in</th><th>Source</th></tr></thead>
        <tbody>{rows.map((entry, index) => <tr key={entry.name + index}>
          <td><strong>{entry.name}</strong></td><td>{entry.generic_name ?? "—"}</td><td>{entry.brand_name ?? "—"}</td>
          <td>{entry.strength ?? "—"}</td><td>{entry.dosage_form ?? "—"}</td>
          <td>{entry.local ? "Local reference" : `${entry.prescriptions} prescription${entry.prescriptions === 1 ? "" : "s"} · ${entry.plans} plan${entry.plans === 1 ? "" : "s"}`}</td>
          <td>{entry.local ? <span className="ph-pill warn">Local only</span> : <span className="ph-pill ok">Clinic</span>}</td>
        </tr>)}</tbody>
      </table>}
  </section>;
}

function SafetyView({ queue, selectedId }: { queue: Draft[]; selectedId: string | null }) {
  const [pick, setPick] = useState<string | null>(selectedId);
  const [data, setData] = useState<Safety | null>(null);
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(false);
  async function load(id: string) {
    setLoading(true); setProblem(""); setData(null);
    try { setData(await api<Safety>(`/api/prescription-review/${id}/patient`)); }
    catch (error) { setProblem(err(error)); }
    finally { setLoading(false); }
  }
  useEffect(() => { if (pick) void load(pick); }, [pick]);
  const plan = data?.plan ?? null;
  const adherence = data?.adherence?.summary;
  return <div className="ph-grid ph-2">
    <section className="ph-card">
      <h2>Choose a patient</h2>
      {queue.length === 0 ? <p className="ph-empty">No patients yet. A prescription must be submitted first.</p> :
        <div className="ph-lookup-list">{queue.map((draft) => <button key={draft.id} type="button" className="ph-lookup" aria-pressed={pick === draft.id} onClick={() => setPick(draft.id)}>
          <strong>Patient <span className="ph-mono">{short(draft.patient)}</span></strong>
          <small>Prescription {short(draft.id)} · {when(draft.created_at)} · {draft.approved ? "plan approved" : "awaiting review"}</small>
        </button>)}</div>}
      <p className="ph-sub">Read-only dossier. The patient identifier is the account reference stored with the prescription.</p>
    </section>
    <section className="ph-card">
      {!pick && <p className="ph-empty">Select a patient to open the safety dossier.</p>}
      {loading && <p>Loading dossier…</p>}
      {problem && <p role="alert" className="ph-alert bad">{problem}</p>}
      {data && <>
        <div className="ph-row between">
          <div><h2>Patient safety dossier</h2><p className="ph-sub"><span className="ph-mono">{data.patient_id}</span></p></div>
          <span className={"ph-pill " + (data.approved ? "ok" : "warn")}>{data.approved ? "Active plan" : "No active plan"}</span>
        </div>
        <div className="ph-kpis">
          <div className="ph-kpi"><span>Adherence</span><b>{adherence?.percentage === null || adherence?.percentage === undefined ? "—" : `${adherence.percentage}%`}</b><small>{adherence ? `${adherence.taken} of ${adherence.eligible} due taken` : "No approved plan yet"}</small></div>
          <div className="ph-kpi"><span>Missed</span><b>{adherence?.missed ?? 0}</b><small>Last 30 days</small></div>
          <div className="ph-kpi"><span>Streak</span><b>{data.adherence?.streak ?? 0}</b><small>Completed days in a row</small></div>
        </div>
        {plan ? <>
          <h3>Active plan · version {plan.version} · {plan.timezone}</h3>
          <table className="ph-table"><thead><tr><th>Medicine</th><th>Strength</th><th>Dose</th><th>Schedule</th><th>Food</th><th>Dates</th></tr></thead>
            <tbody>{plan.medications.map((med) => <tr key={med.id ?? med.medicine_name_as_written}>
              <td><strong>{med.medicine_name_as_written}</strong><br /><small>{med.dosage_form}</small></td>
              <td>{strengthLabel(med) ?? "—"}</td><td>{quantityLabel(med) ?? "—"}</td>
              <td>{(med.schedule ?? []).map((rule) => `${rule.time} ${pretty(rule.slot)}`).join(", ") || pretty(med.frequency_type)}</td>
              <td>{pretty(med.meal_relation)}</td>
              <td>{med.frequency_type === "prn" ? "As needed" : [med.start_date, med.end_date].filter(Boolean).join(" → ") || "Open-ended"}</td>
            </tr>)}</tbody></table>
          {data.today.doses.length > 0 && <><h3>Today · {data.today.day}</h3>
            <table className="ph-table"><thead><tr><th>Time</th><th>Medicine</th><th>Dose</th><th>Status</th></tr></thead>
              <tbody>{data.today.doses.map((dose) => <tr key={dose.id}><td>{clock(dose.due, plan.timezone)}</td><td>{dose.medicine.medicine_name_as_written}</td>
                <td>{quantityLabel(dose.medicine)}</td><td><span className={"ph-pill " + (dose.status === "taken" ? "ok" : dose.status === "missed" || dose.status === "mismatch" ? "bad" : "warn")}>{pretty(dose.status)}</span></td></tr>)}</tbody></table></>}
        </> : <p className="ph-empty">This patient has no approved plan. Approve the reviewed prescription to create the schedule.</p>}
        <h3>Prescription history</h3>
        <table className="ph-table"><thead><tr><th>Prescription</th><th>Received</th><th>Medicines</th><th>Status</th></tr></thead>
          <tbody>{data.prescriptions.map((item) => <tr key={item.id}><td><span className="ph-mono">{short(item.id)}</span></td><td>{when(item.created_at)}</td>
            <td>{item.draft?.medications.length ?? 0}</td><td><StatusPill draft={item} /></td></tr>)}</tbody></table>
      </>}
    </section>
  </div>;
}

function ReportsView({ stats }: { stats: Stats }) {
  const outcomes = stats.outcomes;
  const total = Math.max(1, (outcomes.taken ?? 0) + (outcomes.partial ?? 0) + (outcomes.skipped ?? 0));
  const parts: [string, string, string][] = [
    ["Taken", "#1e5a45", String(outcomes.taken ?? 0)],
    ["Partial", "#c49a45", String(outcomes.partial ?? 0)],
    ["Skipped", "#a63d44", String(outcomes.skipped ?? 0)],
  ];
  let cursor = 0;
  const gradient = parts.map(([, color, value]) => {
    const start = cursor;
    cursor += (Number(value) / total) * 100;
    return `${color} ${start}% ${cursor}%`;
  }).join(", ");
  function exportCsv() {
    const head = "id,created,patient,entity,event,data";
    const escape = (value: unknown) => '"' + String(value).replaceAll('"', '""') + '"';
    const lines = stats.audit.map((row) => [row.id, new Date(row.created * 1000).toISOString(), row.patient, row.entity, row.event, JSON.stringify(row.data)].map(escape).join(","));
    const blob = new Blob([head + "\n" + lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "dose-audit.csv";
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    URL.revokeObjectURL(url);
  }
  return <>
    <div className="ph-kpis">
      <div className="ph-kpi"><span>Prescriptions</span><b>{stats.prescriptions}</b><small>Transcribed for this clinic</small></div>
      <div className="ph-kpi"><span>Approved plans</span><b>{stats.approved_plans}</b><small>{stats.patients} patients</small></div>
      <div className="ph-kpi"><span>Reported scans</span><b>{stats.reported_scans}</b><small>Sent for pharmacist review</small></div>
    </div>
    <div className="ph-grid ph-2">
      <section className="ph-card"><h2>Activity trend</h2><ActivityChart stats={stats} /></section>
      <section className="ph-card">
        <h2>Confirmed dose outcomes</h2>
        <div className="ph-row" style={{ gap: "1.4rem", alignItems: "center" }}>
          <div className="ph-donut" role="img" aria-label="Confirmed dose outcome split" style={{ background: cursor > 0 ? `conic-gradient(${gradient})` : "#ece7da" }}><b>{total && cursor > 0 ? total : 0}</b></div>
          <div style={{ display: "grid", gap: "0.45rem" }}>
            {parts.map(([label, color, value]) => <span key={label} className="ph-legend"><i style={{ background: color }} />{label} · <b>{value}</b></span>)}
            <small className="ph-sub">Recorded on this clinic's plans.</small>
          </div>
        </div>
      </section>
    </div>
    <section className="ph-card">
      <div className="ph-row between"><div><h2>Audit trail</h2><p className="ph-sub">Newest 60 events. Audit rows cannot be edited or deleted.</p></div>
        <button className="ph-btn" type="button" onClick={exportCsv} disabled={!stats.audit.length}>↧ Export audit CSV</button></div>
      {stats.audit.length === 0 ? <p className="ph-empty">No audit events yet.</p> :
        <table className="ph-table"><thead><tr><th>When</th><th>Event</th><th>Patient</th><th>Entity</th><th>Details</th></tr></thead>
          <tbody>{stats.audit.slice(0, 20).map((row) => <tr key={row.id}>
            <td>{when(row.created)}</td><td><strong>{row.event}</strong></td>
            <td><span className="ph-mono">{short(row.patient)}</span></td><td><span className="ph-mono">{short(row.entity)}</span></td>
            <td><span className="ph-mono" style={{ fontSize: "0.76rem" }}>{Object.keys(row.data).length ? JSON.stringify(row.data).slice(0, 90) : "—"}</span></td>
          </tr>)}</tbody></table>}
    </section>
  </>;
}

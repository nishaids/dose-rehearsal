import PackViews from "./PackViews";
import DocumentReview, {SourceDocument} from "./DocumentReview";
import Intervention from "./Intervention";
import { useEffect, useState } from "react";
import { api, img, err, Answer } from "./api";
import Practice from "./Practice";
import story from "./case.json";
import { releaseAudio } from "./Voice";
import Recording from "./Recording";
import Engineering from "./Engineering";
import Governance from "./Governance";
import DeviceReturns from "./DeviceReturns";
import PatientRelease, { PatientView } from "./PatientRelease";

type Draft = {
  doctor: string;
  pharmacist: string;
  clarification: string;
  clarified_by: string;
  pack: "new" | "old" | null;
  amount: number | null;
  time: string | null;
  food: string | null;
  start: string | null;
  end: string | null;
  clock: string | null;
  script: string;
  audio: string;
};
type State = {
  document?:SourceDocument|null;
  id: string;
  version: number;
  draft: Draft;
  packHold?: boolean;
  captureRequired?:boolean;
  product?: {
    actor?:string; at?:number;
    views?:{label:{batch:string;expires:string};reference:string};
    code:string|null;
    comparison:{quarantine:boolean;reason:string;differing:string[]};
    observed?:{name:string;strength:string;unit:string;formulation:string;route:string}|null
  } | null;
  reviewed: boolean;
  reviewer?: string;
  replaceGuide?: boolean;
  missingAudio: string[];
  scripts: Record<string, string>;
  history: {
    rev: number;
    status: string;
    actor: string;
    at: number;
    snapshot: string;
  }[];
  patient: PatientView | null;
  checks: {
    issues: string[];
    fields: Record<string, string | number | null>;
    evidence: Record<string, { quote: string }[]>;
    sourceDiff?: {
      field: string;
      source: string;
      clarification: string | null;
      quote: string;
    }[];
    completeness?: {
      missing: string[];
      optionalMissing: string[];
      resolved: number;
      total: number;
      confidence: number;
    };
  };
};
export default function Counter() {
  const [me, user] = useState<any>(null),
    [cs, load] = useState<State | null>(null),
    [draft, edit] = useState<Draft | null>(null),
    [msg, note] = useState(""),
    [tab, open] = useState("Plan"),
    [name, username] = useState("pharmacist"),
    [pwd, password] = useState("");
  const [checks, review] = useState(false),
    [reconcile, reconciled] = useState(""),
    [heard, listen] = useState(false),
    [packCode, setPackCode] = useState(""),
    [sample, scan] = useState("printed"),
    [ocr, transcribe] = useState(""),
    [ev, evidence] = useState<any>(null),
    [metrics, impact] = useState<any>(null),
    [busy, pending] = useState(false),
    [confirmed, confirm] = useState(false);
  const [caregiver, setRole] = useState(false),
    [consent, consented] = useState(false);
  const url = "/api/cases/" + me?.caseId;
  useEffect(() => {
    if (me?.role !== "staff") return;
    return () => {
      void api("/api/logout", "POST").catch(() => {});
    };
  }, [me]);
  async function refresh(id = me.caseId) {
    const r = await api<State>("/api/cases/" + id);
    load(r);
    edit(r.draft);
    review(false);
    listen(false);
    confirm(false);
  }
  async function init() {
    const m = await api("/api/me");
    user(m);
    if (m.role === "staff") await refresh(m.caseId);
  }
  useEffect(() => {
    init().catch(() => {});
  }, []);
  useEffect(() => {
    if (me?.role !== "staff") return;
    let live = true;
    const read = () =>
      api("/api/evidence")
        .then((x) => {
          if (live) evidence(x);
        })
        .catch((e) => {
          if (live) note(err(e));
        });
    read();
    const t = setInterval(read, 2500);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [me]);
  useEffect(() => {
    if (me?.role === "staff" && tab === "Follow-up")
      api(url + "/impact")
        .then(impact)
        .catch((e) => note(err(e)));
  }, [me, tab]);
  async function act(fn: () => Promise<unknown>, success = "") {
    if (busy) return;
    pending(true);
    note("");
    try {
      await fn();
      if (success) note(success);
    } catch (e) {
      note(err(e));
    } finally {
      pending(false);
    }
  }
  if (!me)
    return (
      <section className="login">
        <div className="kicker">Pharmacist workspace</div>
        <h1>At the counter.</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            act(async () => {
              await api("/api/login", "POST", { name, password: pwd });
              password("");
              await init();
            });
          }}
        >
          <label>
            Staff account
            <input
              value={name}
              onChange={(e) => username(e.target.value)}
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={pwd}
              onChange={(e) => password(e.target.value)}
            />
          </label>
          <button className="primary" disabled={busy}>
            Sign in →
          </button>
        </form>
        <p role="status">{msg}</p>
        <a href="#rehearsal">Open the presenter rehearsal ↗</a>
      </section>
    );
  async function signOut(){
    await api("/api/logout", "POST");
    user(null);
    load(null);
    edit(null);
    evidence(null);
    impact(null);
    open("Plan");
    note("");
    reconciled("");
    transcribe("");
    setRole(false);
    consented(false);
  }
  if(me.role==="registry") return <Governance registry self={me.name} logout={signOut} />;
  if (me.role !== "staff")
    return (
      <>
        <Practice />
        <button
          onClick={() =>
            act(async () => {
              await api("/api/logout", "POST");
              user(null);
            })
          }
        >
          Sign out
        </button>
      </>
    );
  if (!cs || !draft) return <p role="status">{msg || "Opening case…"}</p>;
  const dirty = JSON.stringify(cs.draft) !== JSON.stringify(draft),
    ver = { version: cs.version };
  function field<K extends keyof Draft>(k: K, v: Draft[K]) {
    edit((d) => (d ? { ...d, [k]: v } : d));
    review(false);
    confirm(false);
  }
  async function save() {
    await api(url, "PUT", { ...ver, draft });
    await refresh();
  }
  const promptNames = [
    "pack",
    "amount",
    "time",
    "change",
    "help",
    "success",
    "reminder",
  ];
  async function upload(b: Blob, prompt = "guide") {
    const f = new FormData();
    f.append("file", b, "recorded.wav");
    await api(
      url + "/audio?version=" + cs!.version + "&consent=true&prompt=" + prompt,
      "POST",
      f,
    );
    await refresh();
  }
  const blocked = dirty || !!cs.checks.issues.length;
  const needsVoice = !!cs.missingAudio.length;
  const matching =
    !blocked &&
    draft.amount === story.plan.amount &&
    draft.pack === story.plan.pack &&
    draft.food === story.plan.food &&
    draft.time === story.plan.time &&
    draft.script === cs.scripts.guide &&
    !draft.start &&
    !draft.end &&
    (!draft.clock || draft.clock === story.plan.clock);
  async function importSarah() {
    if (!matching || !cs || !needsVoice) return;
    const clips = await releaseAudio(cs.scripts);
    let version = cs.version;
    try {
      for (const { name, clip } of clips) {
        if (!cs.missingAudio.includes(name)) continue;
        const data = new FormData();
        data.append("file", clip, "sarah-" + name + ".wav");
        await api(
          url + "/audio?version=" + version + "&consent=true&prompt=" + name,
          "POST",
          data,
        );
        version++;
      }
    } finally {
      await refresh();
    }
  }
  const revised = cs.history[0],
    published =
      revised?.status === "active"
        ? (JSON.parse(revised.snapshot) as Draft)
        : null;
  async function job(kind: string, image = "before") {
    await api(url + "/jobs", "POST", {
      ...ver,
      kind,
      image,
      confirmedSynthetic: true,
      confirmedScript: confirmed,
    });
    evidence(await api("/api/evidence"));
  }
  function input(label: string, key: keyof Draft, type = "text") {
    return (
      <label>
        {label}
        <input
          type={type}
          value={draft![key] ?? ""}
          onChange={(e) =>
            field(key, e.target.value || (type === "text" ? "" : null))
          }
        />
      </label>
    );
  }
  function select(label: string, key: keyof Draft, opts: string[]) {
    return (
      <label>
        {label}
        <select
          value={draft![key] ?? ""}
          onChange={(e) =>
            field(
              key,
              key === "amount"
                ? Number(e.target.value) || null
                : e.target.value || null,
            )
          }
        >
          <option value="">Unconfirmed</option>
          {opts.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <section className="workspace">
      <aside className="queue">
        <div className="kicker">Case queue</div>
        <div>
          <strong>{cs.patient?.label ?? "Unassigned"}</strong>
          <small>Discharge · evening</small>
          <b>
            {blocked
              ? "Resolve draft"
              : needsVoice
                ? "Complete voice"
                : cs.reviewed
                  ? "Review recorded"
                  : "Review voice"}
          </b>
        </div>
        <p>
          {revised
            ? "Issued r" + revised.rev + " · " + revised.status
            : "No issued revision"}
        </p>
      </aside>
      <div className="caseBody">
        <header className="casehead">
          <div>
            <div className="kicker">Discharge pharmacy · fictional case</div>
            <h1>{cs.patient ? cs.patient.label + "’s plan" : "Meena’s evening plan"}</h1>
          </div>
          <button
            onClick={() =>
              act(signOut)
            }
          >
            Sign out
          </button>
        </header>
        <div className="tabs">
          {[
            "Plan",
            "Voice",
            "Evidence",
            "Practice",
            "Follow-up",
            "History",
            ...(me.roster?["Safety"]:[]),
          ].map((t) => (
            <button
              key={t}
              className={tab === t ? "selected" : ""}
              aria-pressed={tab === t}
              disabled={busy}
              onClick={() => {
                open(t);
                note("");
                window.scrollTo(0, 0);
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div
          className={
            "reviewBar " +
            (blocked && ["Plan", "Voice"].includes(tab) ? "attention" : "")
          }
        >
          <div>
            {["Plan", "Voice"].includes(tab) && blocked && (
              <div className="issues" role="alert">
                <b>Approval blocked</b>
                {dirty
                  ? "Save changes to recheck the source."
                  : cs.checks.issues.join(" · ")}
              </div>
            )}
            <div className="status" role="status">
              {msg ||
                "Draft " +
                  cs.version +
                  " · " +
                  (dirty
                    ? "Unsaved edits"
                    : cs.reviewed
                      ? "Review recorded"
                      : blocked
                        ? "Needs clarification"
                        : needsVoice
                          ? "Voice review pending"
                          : "Ready for listening review")}
            </div>
          </div>
          {tab === "Plan" && (
            <div className="reviewActions">
              {blocked && !dirty && (
                <button
                  className="primary"
                  disabled={
                    busy ||
                    draft.doctor !== story.source ||
                    draft.pharmacist !== story.stop
                  }
                  onClick={() => {
                    field("clarification", story.clarification);
                    field("clarified_by", "Dr Anu · fictional case card");
                    field("amount", 1);
                    if (cs.missingAudio.includes("guide"))
                      field("script", cs.scripts.guide);
                  }}
                >
                  Use fictional clarification
                </button>
              )}
              {dirty && (
                <button
                  className="primary"
                  disabled={busy || !dirty}
                  onClick={() => act(save, "Draft saved")}
                >
                  Save draft
                </button>
              )}
              {!blocked && (
                <button
                  className="primary"
                  disabled={blocked}
                  onClick={() => {
                    open("Voice");
                    note("");
                    window.scrollTo(0, 0);
                  }}
                >
                  Review voice →
                </button>
              )}
            </div>
          )}
        </div>
        {tab === "Plan" && (
          cs.packHold ? <p role="alert">Release on hold. Check the pack in Voice, review and sign a fresh plan. Contact the recipient if a previous copy was handed over.</p> :
          <PatientRelease
            key={cs.id+":"+cs.patient?.id+":"+cs.version}
            url={url}
            version={cs.version}
            patient={cs.patient}
            refresh={() => refresh()}
          />
        )}
        {tab === "Plan" && (
          <div className="columns">
            <article>
              <div className="kicker">Source evidence</div>
              <h2>Discharge notes</h2>
              <DocumentReview key={cs.id+":"+cs.version} url={url} version={cs.version}
                disabled={busy||dirty} saved={cs.document} act={act} refresh={refresh}/>
              {cs.document && <p>Verified source. Record corrections in the clarification or replace the scan.</p>}
              {(["doctor", "pharmacist"] as const).map((k) => (
                <label key={k}>
                  {k === "doctor"
                    ? "Doctor’s instruction"
                    : "Pharmacist’s note"}
                  <textarea
                    readOnly={k==="doctor" && !!cs.document}
                    value={draft[k]}
                    onChange={(e) => field(k, e.target.value)}
                  />
                </label>
              ))}
              <div className="row photos">
                {["old", "new"].map((k) => (
                  <figure key={k}>
                    <img src={img(k + ".jpg")} alt={k + " pack"} />
                    <figcaption>
                      {k === "old"
                        ? "Previous · two stripes"
                        : "Current · circle"}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <details>
                <summary>Read a printed fixture</summary>
                <select
                  aria-label="Scan quality"
                  value={sample}
                  onChange={(e) => {
                    scan(e.target.value);
                    transcribe("");
                  }}
                >
                  {["printed", "blurred", "handwriting"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
                {sample !== "handwriting" && (
                  <img
                    className="scan"
                    src={img(sample + ".png")}
                    alt="Fictional discharge source"
                  />
                )}
                <button
                  onClick={() =>
                    act(async () => {
                      const r = await api("/api/ocr/" + sample, "POST");
                      transcribe(r.text);
                      note(r.state);
                    })
                  }
                >
                  Run local OCR
                </button>
                {ocr && !cs.document && (
                  <p>
                    {ocr}{" "}
                    <button onClick={() => field("doctor", ocr)}>
                      Use transcription
                    </button>
                  </p>
                )}
              </details>
            </article>
            <article>
              <div className="kicker">Draft for staff review</div>
              <h2>Confirm the change</h2>
              <div className="grid2">
                {select("Current pack", "pack", ["new", "old"])}
                {select("Whole tablets", "amount", ["1", "2", "3"])}
                {select("Time of day", "time", ["morning", "evening"])}
                {select("Food cue", "food", ["before", "after"])}
              </div>
              <details>
                <summary>Dates and reminder time</summary>
                <div className="grid2">
                  {input("Starts", "start", "date")}
                  {input("Ends", "end", "date")}
                  {input("Explicit reminder clock", "clock", "time")}
                </div>
              </details>
              <label>
                Clarified instruction
                <textarea
                  value={draft.clarification}
                  onChange={(e) => field("clarification", e.target.value)}
                />
              </label>
              {input("Clarifying professional", "clarified_by")}

              {ev?.adaptionArtifacts?.draft &&
                ev.adaptionArtifacts.draft.input ===
                  draft.doctor + " " + draft.pharmacist && (
                  <details>
                    <summary>Previously generated Adaption draft</summary>
                    <pre>
                      {JSON.stringify(
                        ev.adaptionArtifacts.draft.prediction,
                        null,
                        2,
                      )}
                    </pre>
                    <button
                      onClick={() => {
                        const f = ev.adaptionArtifacts.draft.prediction.fields;
                        edit({
                          ...draft,
                          amount: f.amount,
                          pack: f.pack,
                          time: f.time,
                          food: f.food,
                          start: f.start,
                          end: f.end,
                        });
                      }}
                    >
                      Use as unreviewed draft
                    </button>
                  </details>
                )}

              <details>
                <summary>Local extraction and evidence spans</summary>
                {Object.entries(cs.checks.evidence).map(([k, v]) => (
                  <p key={k}>
                    <b>{k}</b> {v.map((e) => e.quote).join(" / ") || "Unknown"}
                  </p>
                ))}
                <button
                  onClick={() => {
                    const f = cs.checks.fields;
                    edit({
                      ...draft,
                      pack: f.pack as Draft["pack"],
                      amount: f.amount as number | null,
                      time: f.time as string | null,
                      food: f.food as string | null,
                      start: f.start as string | null,
                      end: f.end as string | null,
                    });
                  }}
                >
                  Copy extracted fields to draft
                </button>
              </details>
            </article>
          </div>
        )}
        {tab === "Safety" && <Governance self={me.name} logout={signOut} />}
        {tab === "Voice" && (
          <article>
            {cs.product !== undefined && <section className="packCheck" aria-label="Counter pack verification">
              <h2>Check the replacement pack</h2>
              <p>Fictional order · Practice B · Fictional B · Synthetic alpha · 1 mg tablet · oral. Compare the ring pack at the counter.</p>
              <details>
                <summary>Fictional labels for this rehearsal</summary>
                <p>SIM-A · old striped pack<br/>SIM-B-2 · similar pack, 2 mg<br/>SIM-B-XR · extended release<br/>SIM-B · ring pack, 1 mg</p>
                <p>Training codes only. This check cannot identify real medicine.</p>
              </details>
              <PackViews key={cs.version} url={url} version={cs.version} disabled={busy||dirty}
                act={act} refresh={refresh} saved={cs.product}/>
              {!cs.captureRequired && <form onSubmit={e=>{e.preventDefault(); void act(async()=>{
                await api(url+"/product","POST",{...ver,code:packCode.trim()});
                setPackCode("");
                await refresh();
              })}}>
                <label>Fictional pack code<input autoComplete="off" value={packCode} onChange={e=>setPackCode(e.target.value)} maxLength={48} required/></label>
                <button disabled={dirty||busy||!packCode.trim()}>Check pack</button>
              </form>}
              {cs.product?.observed && <p>Observed · {cs.product.observed.name}, {cs.product.observed.strength} {cs.product.observed.unit} {cs.product.observed.formulation}, {cs.product.observed.route}</p>}
              {cs.product?.comparison.quarantine ?
                <p role="alert">Quarantine this pack. {cs.product.comparison.reason}. {cs.product.comparison.differing.join(", ")}. Set it aside and check a replacement. Review and download are blocked.</p>
                : <p role="status">{cs.product ? "Fictional product matched · "+cs.product.code : "Pack check required before review."}</p>}
            </section>}
            <h2>Review the Tamil narration</h2>
            {cs.replaceGuide && (
              <p role="alert">The saved guide belongs to an earlier draft. Replace it and check the dates, reminder and spoken instructions before review.</p>
            )}
            {needsVoice && (
              <div className="voiceLoad">
                <p>
                  {cs.missingAudio.length} recordings missing ·{" "}
                  {matching
                    ? "Sarah’s saved audio matches these instructions. Import fills missing clips only."
                    : "For Sarah’s audio, first save the matching fictional plan and script."}
                </p>
                <button
                  className="primary"
                  disabled={!matching || busy}
                  onClick={() =>
                    act(
                      importSarah,
                      "Saved audio imported. Listen before review.",
                    )
                  }
                >
                  Import Sarah’s recordings
                </button>
              </div>
            )}
            <p>
              {draft.pack === "new" ? "Circle pack" : "Check pack"} ·{" "}
              {draft.amount ?? "Unknown quantity"} whole tablet(s) ·{" "}
              {draft.time ?? "Unknown time"} ·{" "}
              {draft.food ? draft.food + " food" : "No food cue"} ·{" "}
              {draft.clock ?? "No alarm"}
            </p>
            <p>
              {draft.start ?? "Open start"} — {draft.end ?? "Open end"}
            </p>
            <details>
              <summary>Source and clarification</summary>
              <p>{draft.doctor}</p>
              <p>{draft.pharmacist}</p>
              <p>
                {draft.clarified_by} {draft.clarification}
              </p>
              <pre>{draft.audio}</pre>
            </details>
            <label>
              Plan script
              <textarea
                lang="ta"
                value={draft.script}
                onChange={(e) => field("script", e.target.value)}
              />
            </label>
            {dirty && <button onClick={() => act(save)}>Save changes</button>}
            <p>
              Listen for meaning, pack markings and pronunciation.{" "}
              <a href="/tamil-preview" target="_blank" rel="noreferrer">
                Compare Tamil voices
              </a>
            </p>
            <p>
              Any ElevenLabs audio is credited to ElevenLabs for non-commercial
              demonstration only.
            </p>
            {cs.missingAudio.includes("guide") ? (
              <p>Record or import a guide after clarifying the plan.</p>
            ) : (
              <audio
                key={draft.audio}
                controls
                src={url + "/audio?v=" + draft.audio}
                onEnded={() => listen(true)}
              />
            )}
            <details>
              <summary>Rehearsal questions and explanation</summary>
              {promptNames.map((k) => (
                <div key={k}>
                  <p>
                    {k} · <span lang="ta">{cs.scripts[k]}</span>{" "}
                    {cs.missingAudio.includes(k) ? (
                      "Recording needed"
                    ) : (
                      <audio
                        controls
                        src={url + "/prompt/" + k + "?v=" + cs.version}
                      />
                    )}
                  </p>
                  {!dirty && (
                    <>
                      <Recording accept={(b) => upload(b, k)} />
                      <label>
                        Import consented {k} WAV
                        <input
                          type="file"
                          accept=".wav"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) act(() => upload(f, k));
                          }}
                        />
                      </label>
                    </>
                  )}
                </div>
              ))}
            </details>
            <details>
              <summary>Replace audio or record locally</summary>
              <label>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => confirm(e.target.checked)}
                />
                I confirm this fictional Tamil script for generation.
              </label>
              <button
                disabled={busy || blocked || !confirmed || matching}
                onClick={() =>
                  act(
                    () => job("elevenlabs"),
                    "Voice job submitted. Check Evidence.",
                  )
                }
              >
                Generate with ElevenLabs
              </button>
              <label>
                Import a consenting speaker’s PCM WAV
                <input
                  type="file"
                  accept=".wav"
                  disabled={dirty}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) act(() => upload(f));
                  }}
                />
              </label>
              {!dirty && <Recording accept={upload} />}
            </details>
            {!!cs.checks.completeness?.missing.length && (
              <div role="alert" className="handoff">
                <p>
                  Release is blocked until these fields have a confirmed value:{" "}
                  {cs.checks.completeness.missing.join(", ")}.
                </p>
                <p role="status">
                  {cs.checks.completeness.resolved} of {cs.checks.completeness.total}{" "}
                  fields resolved. The average score cannot hide a missing field.
                </p>
              </div>
            )}
            {!!cs.checks.sourceDiff?.length && (
              <div role="alert" className="handoff">
                <p>
                  The clarification drops or changes these original facts. Check
                  each one against the source note before you review.
                </p>
                <ul>
                  {cs.checks.sourceDiff.map((r) => (
                    <li key={r.field}>
                      <strong>{r.field}</strong> — source “{r.source}”{" "}
                      {r.quote ? `(“${r.quote}”) ` : ""}→ clarification{" "}
                      {r.clarification ? `“${r.clarification}”` : "omits it"}
                    </li>
                  ))}
                </ul>
                <label>
                  Reconciliation note · required
                  <textarea
                    value={reconcile}
                    onChange={(e) => reconciled(e.target.value)}
                    placeholder="Name the professional and say why each original fact changes."
                  />
                </label>
                <p role="status">
                  {reconcile.trim().length >= 20
                    ? "Recorded with the review and the audit trail."
                    : "At least 20 characters. This note is signed with the review."}
                </p>
                <button
                  disabled={busy}
                  onClick={() =>
                    act(async () => {
                      await api(url + "/restore-source", "POST", ver);
                      await refresh();
                    }, "Original source restored. Review again.")
                  }
                >
                  Restore the original source text
                </button>
              </div>
            )}
            <label>
              <input
                type="checkbox"
                checked={checks}
                onChange={(e) => review(e.target.checked)}
              />
              As a fluent reviewer, I checked all fields, pack identities, Tamil
              cues, explanation and exact narration.
            </label>
            {!heard && !cs.reviewed && (
              <p>Play the narration to the end to enable review.</p>
            )}
            <button
              className={!needsVoice && !cs.reviewed ? "primary" : ""}
              disabled={
                busy ||
                blocked ||
                needsVoice ||
                !checks ||
                !heard ||
                (cs.product !== undefined && (!cs.product || cs.product.comparison.quarantine)) ||
                cs.reviewed ||
                (!!cs.checks.sourceDiff?.length && reconcile.trim().length < 20)
              }
              onClick={() =>
                act(async () => {
                  await api(url + "/review", "POST", {
                    ...ver,
                    heard: true,
                    fluent: true,
                    fields: true,
                    audio: draft.audio,
                    reconcile,
                  });
                  await refresh();
                }, "Review recorded")
              }
            >
              Record review
            </button>{" "}
            {cs.reviewed && cs.reviewer && (
              <p role="status">Reviewed by {cs.reviewer}. {cs.reviewer === me.name ?
                "Sign out. A different authorized colleague must sign in and issue this plan." :
                "Check the reviewer, the patient and the full instruction before signing."}</p>
            )}
            <button
              className={cs.reviewed ? "primary" : ""}
              disabled={busy || blocked || needsVoice || !cs.reviewed || cs.reviewer === me.name}
              onClick={() =>
                act(async () => {
                  await api(url + "/approve", "POST", ver);
                  await refresh();
                  open("History");
                }, "Signed plan ready")
              }
            >
              Approve and sign
            </button>
          </article>
        )}
        {tab === "Evidence" && (
          <article>
            <h2>Provider evidence</h2>
            {me.roster && <Engineering available={ev?.available} />}
            {ev?.transitionDemo && (
              <details>
                <summary>Compare four fictional medicines</summary>
                <p>Training example only. Product verification is pending, interaction checks are unavailable and this comparison cannot be signed.</p>
                <dl>
                  {ev.transitionDemo.transitions.map((edge: any) => (
                    <div key={edge.line}>
                      <dt>{edge.previous?.product?.name ?? "New"} → {edge.current.product?.name ?? "Unknown product"}</dt>
                      <dd>
                        {edge.changes.join(", ")} · {edge.current.state}
                        {edge.flags?.includes("quarantine_product") &&
                          " · Quarantine: " +
                            (edge.identity?.reason ||
                              "product identity uncertain")}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
            <div className="row photos">
              {["retake-before.jpg", "new.jpg"].map((p, i) => (
                <figure key={p}>
                  <img src={img(p)} alt={i ? "Retake" : "Simulated blur"} />
                  <figcaption>
                    <b>{i ? "Staged retake" : "Staged blur"}</b>
                    {(() => {
                      const id = i ? "after" : "before",
                        job = ev?.jobs.find(
                          (j: any) =>
                            j.kind === "gemini" && j.result.photo?.image === id,
                        ),
                        result = job?.result,
                        photo = result?.photo || ev?.localPhoto[id];
                      return photo ? (
                        <>
                          <p>
                            <strong>
                              {result?.state === "live"
                                ? "Saved Gemini result · " +
                                  new Date(job.created * 1000).toLocaleString()
                                : "Local check"}
                            </strong>
                            {result?.reason && " · Gemini " + result.reason}
                          </p>
                          <p>
                            {photo.flag} · {photo.observation}
                          </p>
                          <p>{photo.retake}</p>
                          <p>Staff can inspect this image manually.</p>
                        </>
                      ) : null;
                    })()}
                  </figcaption>
                </figure>
              ))}
            </div>
            <p>
              Only these rendered demo packs are eligible for Gemini. Assign
              identities at the counter.
            </p>
            <p>
              Adaption · {story.adaption.status} · {story.adaption.model} ·{" "}
              {story.adaption.iterations} iteration. Provider win rate{" "}
              {(story.adaption.providerWinRate * 100).toFixed(2)}%. Extraction
              accuracy for this checkpoint is unverified. The local extractor
              remains active.
            </p>
            <small>Saved run {story.adaption.run}</small>
            {ev && (
              <>
                {Object.keys(ev.adaptionArtifacts).length > 0 && (
                  <details open>
                    <summary>Previously generated Adaption results</summary>
                    <pre>{JSON.stringify(ev.adaptionArtifacts, null, 2)}</pre>
                  </details>
                )}
                <p>
                  {Object.entries(ev.available)
                    .map(([k, v]) => {
                      const saved = ev.jobs.find(
                        (j: any) =>
                          j.kind === k &&
                          (j.result.apiKeyRead ||
                            j.result.run ||
                            j.result.state === "live"),
                      )?.result;
                      if (saved?.apiKeyRead)
                        return (
                          "ElevenLabs · " +
                          saved.apiKeyRead +
                          " · MCP samples saved"
                        );
                      if (saved?.run) return "Adaption · " + saved.status;
                      if (saved?.state === "live")
                        return k + " · saved provider response";
                      return (
                        k +
                        " · " +
                        (!ev.credentials[k]
                          ? "key absent"
                          : v
                            ? "configured · access unverified"
                            : "checks pending")
                      );
                    })
                    .join("  /  ")}
                </p>
                {ev.jobs.map((j: any) => (
                  <details key={j.id}>
                    <summary>
                      {j.kind} ·{" "}
                      {j.result.state === "live"
                        ? "Previously generated · " +
                          new Date(j.created * 1000).toLocaleString()
                        : j.result.state || j.status}
                    </summary>
                    <pre>{JSON.stringify(j.result, null, 2)}</pre>
                    {j.result.preview === "/tamil-preview" && (
                      <p>
                        <a
                          href="/tamil-preview"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Listen to the Tamil clips ↗
                        </a>
                      </p>
                    )}
                    {j.result.audio && (
                      <audio controls src={"/api/preview/" + j.id} />
                    )}
                    {j.result.audio && (
                      <button
                        onClick={() =>
                          act(async () => {
                            await api(url + "/bind/" + j.id, "POST", ver);
                            await refresh();
                            open("Voice");
                          })
                        }
                      >
                        Bind clip for review
                      </button>
                    )}
                    {["running", "queued"].includes(j.status) &&
                      j.result.status !== "succeeded" && (
                        <button
                          onClick={() =>
                            act(() =>
                              api("/api/jobs/" + j.id + "/cancel", "POST"),
                            )
                          }
                        >
                          Cancel job
                        </button>
                      )}
                  </details>
                ))}
                <details>
                  <summary>Held-out evaluation</summary>
                  <pre>{JSON.stringify(ev.evaluation, null, 2)}</pre>
                </details>
              </>
            )}
          </article>
        )}
        {tab === "History" && (
          <article>
            <h2>Issued revisions</h2>
            {!revised && (
              <p>
                Complete the exact voice review to issue the first revision.
              </p>
            )}
            {cs.history.map((r) => (
              <details key={r.rev} open>
                <summary>
                  Revision {r.rev} · {r.status} · {r.actor}
                </summary>
                <p>{new Date(r.at * 1000).toLocaleString()}</p>
                {r.rev !== revised?.rev ? <p>Superseded · retained for audit</p> :
                  cs.packHold ? <p role="alert">Download on hold. Check the replacement pack and issue a new revision.</p> :
                  r.status === "withdrawn" || (cs.patient?.handoff?.revision===r.rev && !cs.patient?.handoff?.stale)
                  ? <a href={url + "/bundle/" + r.rev}>Download signed Android bundle ↓</a>
                  : <button onClick={()=>open("Plan")}>Verify patient before download</button>}
                <pre>{r.snapshot}</pre>
              </details>
            ))}
            {revised && (
              <button
                onClick={() => {
                  if (
                    window.confirm("Issue a signed withdrawal for this case?")
                  )
                    act(async () => {
                      await api(url + "/withdraw", "POST", ver);
                      await refresh();
                    });
                }}
              >
                Issue withdrawal
              </button>
            )}
          </article>
        )}
        {tab === "Practice" &&
          (cs.packHold ? <p role="alert">Rehearsal paused. Check both packs with the pharmacist.</p> : published && revised ? (
            <article>
              <h2>Counter rehearsal</h2>
              <label>
                Practising as
                <select
                  value={caregiver ? "caregiver" : "patient"}
                  onChange={(e) => {
                    setRole(e.target.value === "caregiver");
                    consented(false);
                    note("");
                  }}
                >
                  <option value="patient">Patient</option>
                  <option value="caregiver">Caregiver</option>
                </select>
              </label>
              {caregiver && (
                <label>
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => consented(e.target.checked)}
                  />{" "}
                  Caregiver has permission to practise
                </label>
              )}
              {(!caregiver || consent) && (
                <Practice
                  key={revised.rev + String(caregiver)}
                  revision={revised.rev}
                  plan={{
                    amount: published.amount!,
                    time: published.time!,
                    food: published.food,
                  }}
                  packUrl={url + "/revision-pack/" + revised.rev + "/"}
                  audio={url + "/revision-audio/" + revised.rev}
                  onDone={(a: Answer[], help) =>
                    act(
                      () =>
                        api("/api/results", "POST", {
                          id: crypto.randomUUID(),
                          caseId: me.caseId,
                          revision: revised.rev,
                          role: caregiver ? "caregiver" : "patient",
                          consent: caregiver && consent,
                          practiceDate: new Date().toLocaleDateString("sv-SE"),
                          attempts: a,
                          help,
                          reopened24h: false,
                        }),
                      "Counter session recorded",
                    )
                  }
                />
              )}
            </article>
          ) : (
            <p>Issue a reviewed revision to practise at the counter.</p>
          ))}
        {tab === "Follow-up" && (
          <article>
            <h2>Returned sessions</h2>
              {ev?.transitionDemo && (
                <DeviceReturns url={url} refresh={async () => impact(await api(url + "/impact"))} />
              )}
              <p>Totals include counter practice and unsigned files. Only signed device sessions have device verification.</p>
            <label>
                Import a legacy summary · unverified
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f)
                    act(async () => {
                      if (f.size > 65536) throw Error("Select a summary under 64 KB.");
                      const r = await api(
                        "/api/results",
                        "POST",
                        JSON.parse(await f.text()),
                      );
                      impact(await api(url + "/impact"));
                      note(
                        r.duplicate ? "Already imported" : "Session returned",
                      );
                    });
                }}
              />
            </label>
            <a href={url + "/impact.csv"}>Export synthetic CSV ↓</a>
            {metrics && (
              <>
                <dl>
                  {Object.entries(metrics)
                    .filter(([k]) => k !== "sessions")
                    .map(([k, v]) => (
                      <ReactMetric key={k} k={k} v={v} />
                    ))}
                </dl>
                {metrics.needsAttention!==undefined&&<p role="status">Signed returns awaiting follow-up · {metrics.needsAttention}</p>}
                {metrics.sessions.map((r: any) => (
                  <div className="returnedSession" key={r.id}><p>
                    {r.role} · revision {r.revision} · {r.deviceVerified ? "Signed device" : "Unverified source"} ·{" "}
                    {r.scores.map((v: string[], i: number) => (
                      <span key={i}>
                        {i ? " · After explanation — " : "First attempt — "}
                        {v.join(", ").replaceAll("_", " ") || "Matched"}
                      </span>
                    ))}
                    {r.help?.length > 0 &&
                      " · Help — " + r.help.join(", ").replaceAll("_", " ")}
                  {r.superseded&&" · Earlier revision, excluded from current totals"}
                  </p>
                  {metrics.needsAttention!==undefined&&<Intervention url={url} version={cs.version} result={r} hold={cs.packHold}
                    refresh={async()=>impact(await api(url+"/impact"))}/>}
                  </div>
                ))}
              </>
            )}
          </article>
        )}
      </div>
    </section>
  );
}
function ReactMetric({ k, v }: { k: string; v: unknown }) {
  return (
    <div>
      <dt>{k.replace(/([A-Z])/g, " $1")}</dt>
      <dd>
        {Array.isArray(v) ? v.join(" / ") : v == null ? "Missing" : String(v)}
      </dd>
    </div>
  );
}

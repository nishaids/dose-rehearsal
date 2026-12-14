import { useState } from "react";
import { api, err } from "./api";

export type PatientView = {
  id: string;
  label: string;
  secondKind: string;
  revision: number | null;
  handoff: {
    id: string;
    revision: number;
    at: number;
    actor: string;
    stale: boolean;
  } | null;
};

export default function PatientRelease({
  url,
  version,
  patient,
  refresh,
}: {
  url: string;
  version: number;
  patient: PatientView | null;
  refresh: () => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [second, setSecond] = useState("");
  const [checked, setChecked] = useState(false);
  const [clash, setClash] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!patient)
    return (
      <section className="releaseGate" aria-label="Patient release">
        <div className="kicker">Patient identity · release gate</div>
        <p role="alert">
          No patient is bound to this case. Do not hand over any guidance.
        </p>
      </section>
    );

  const handoff = patient.handoff;
  const bound = patient;

  async function check() {
    setMsg("");
    setClash([]);
    if (!name.trim() || !second.trim()) return;
    try {
      const r = await api<{ duplicates: { label: string; reason: string }[] }>(
        "/api/patients/check",
        "POST",
        { name, second },
      );
      setClash(r.duplicates.map((d) => d.label + " — " + d.reason));
      if (!r.duplicates.length) setMsg("No similar patient record found.");
    } catch (e) {
      setMsg(err(e));
    }
  }

  async function release() {
    if (busy || !checked) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await api<{ duplicate: boolean; handoff: { revision: number } }>(
        url + "/release",
        "POST",
        {
          version,
          patient: bound.id,
          name,
          second,
          confirmed: true,
        },
      );
      setMsg(
        (r.duplicate ? "Release already frozen at " : "Released and frozen at ") +
          "revision " +
          r.handoff.revision +
          ". Check the printed label and the phone before handover.",
      );
      setName("");
      setSecond("");
      setChecked(false);
      await refresh();
    } catch (e) {
      setMsg(err(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="releaseGate" aria-label="Patient release">
      <div className="kicker">Patient identity · release gate</div>
      <h3>Check two identifiers before handover</h3>
      <p>
        Selected patient <strong>{patient.label}</strong>. Second identifier:{" "}
        {patient.secondKind}. {patient.revision
          ? "Latest issued revision " + patient.revision + "."
          : "No issued revision yet."}
      </p>
      {handoff ? (
        <p role="status">
          Frozen handoff at revision {handoff.revision} by {handoff.actor}.{" "}
          {handoff.stale
            ? "A newer revision exists. Check both identifiers again before the next handover."
            : "This snapshot still matches the latest signed revision."}
        </p>
      ) : (
        <p>No frozen handoff yet. Release authorises this exact revision only.</p>
      )}
      <div className="grid2">
        <label>
          Full name as recorded
          <input
            autoComplete="off"
            value={name}
            maxLength={120}
            onChange={(e) => {
              setName(e.target.value);
              setClash([]);
            }}
          />
        </label>
        <label>
          {patient.secondKind}
          <input
            autoComplete="off"
            value={second}
            maxLength={120}
            onChange={(e) => {
              setSecond(e.target.value);
              setClash([]);
            }}
            onBlur={() => void check()}
          />
        </label>
      </div>
      {clash.length > 0 && (
        <p role="alert">
          Similar patient record: {clash.join("; ")}. Do not release. Resolve the
          duplicate in person.
        </p>
      )}
      <label>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />{" "}
        I checked both identifiers with the patient in person and this is the
        selected patient
      </label>
      <button className="primary" disabled={busy || !checked} onClick={release}>
        Verify two identifiers and release
      </button>
      <p role="status">{msg}</p>
    </section>
  );
}

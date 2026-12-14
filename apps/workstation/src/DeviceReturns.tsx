import { useEffect, useState } from "react";
import { api, err } from "./api";

type Receipt = {
  revision: number | null;
  fingerprint: string | null;
  status: "withdrawn" | "active" | null;
  acknowledged: boolean;
  receiptRevision: number | null;
  staleReceipt: boolean;
};

export default function DeviceReturns({ url, refresh }: { url: string; refresh: () => Promise<void> }) {
  const [device, setDevice] = useState<Receipt>();
  const [fingerprint, setFingerprint] = useState("");
  const [file, setFile] = useState<File>();
  const [msg, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const value = fingerprint.toLowerCase().replace(/\s/g,"");
  useEffect(() => {
    let live = true;
    api<Receipt>(url + "/device").then(x => { if(live) setDevice(x); })
      .catch(e => { if(live) setMessage(err(e)); });
    return () => { live = false; };
  }, [url]);

  async function apply(revoke = false) {
    if (busy || !device) return;
    setBusy(true);
    setMessage("");
    try {
      if (revoke && device.fingerprint && confirm) {
        await api(url + "/device/" + device.fingerprint,"DELETE");
        setMessage("Future returns from this key are blocked. Offline copies remain on the phone.");
      } else if (file && !revoke) {
        if (file.size > 65536) throw new Error("Select a signed JSON file under 64 KB.");
        const proof = JSON.parse(await file.text());
        if (!device.fingerprint) {
          await api(url + "/device","POST",{ fingerprint: value, proof });
          setDevice(await api(url + "/device"));
        }
        const result = await api(url + "/signed-return","POST",proof);
        setMessage(result.duplicate ? "Already verified." : "Signature and installed revision verified.");
      }
      setDevice(await api(url + "/device"));
      setConfirm(false);
      setFingerprint("");
      await refresh();
    } catch (error) { setMessage(err(error)); }
    finally { setBusy(false); }
  }

  return <section className="handoff">
    <h3>Device handoff</h3>
    {device?.revision ? <>
      <p role="status">Revision {device.revision} · {device.status} · {device.acknowledged ?
        "Signed installation receipt received" :
        "No receipt. Contact the patient or responsible staff and confirm installation in person."}</p>
      {device.staleReceipt &&
        <p role="alert">The phone last confirmed revision {device.receiptRevision}, but this case now has revision {device.revision}. Check the installed plan on the phone in person. Do not assume the new guidance is installed.</p>}
      {!device.acknowledged && device.status === "withdrawn" &&
        <p role="alert">Urgent follow-up required. An offline phone may still show the earlier guide.</p>}
      <p>A receipt confirms a device report only. It cannot establish understanding or medicine use.</p>
      {device.fingerprint ? <details>
        <summary>Paired phone · {device.fingerprint.slice(0,12)}…</summary>
        <p style={{overflowWrap:"anywhere"}}>{device.fingerprint}</p>
        <label><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/> Block this key permanently on this workstation</label>
        <button disabled={busy || !confirm} onClick={()=>apply(true)}>Revoke phone</button>
      </details> : <>
        <p>Check the patient and case in person. On the installed phone open staff mode and choose Show device fingerprint. Enter the full code directly from the phone.</p>
        <label>Device fingerprint
          <input autoComplete="off" value={fingerprint} maxLength={96} onChange={e=>setFingerprint(e.target.value)} />
        </label>
      </>}
      <label>{device.fingerprint ? "Signed practice or installation receipt" : "Signed installation receipt"}
        <input type="file" accept=".json" onChange={e=>{setFile(e.target.files?.[0]); setMessage("");}}/>
      </label>
      <button className="primary" disabled={busy || !file || (!device.fingerprint && !/^[a-f0-9]{64}$/.test(value))} onClick={()=>apply()}>
        {device.fingerprint ? "Verify signed file" : "Pair and verify receipt"}
      </button>
    </> : device && <p>Issue a reviewed plan before pairing.</p>}
    <p role="status">{msg}</p>
  </section>;
}

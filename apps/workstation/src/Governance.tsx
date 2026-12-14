import { useEffect, useState } from "react";
import { api, err } from "./api";

type Member = { account:string; state:string; scope:string; valid_until:number; expired:boolean; generation:number; verified_by:string };
type Person = { id:string; label:string; secondKind:string };
type Event = { at:number; actor:string; event:string };

function value(data: FormData,key:string) { return String(data.get(key) ?? "").trim() }

export default function Governance({ registry=false, self, logout }: {registry?:boolean;self:string;logout:()=>Promise<void>}) {
  const [members,setMembers]=useState<Member[]>([]);
  const [people,setPeople]=useState<Person[]>([]);
  const [events,setEvents]=useState<Event[]>([]);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);

  async function load(){
    setMembers(await api("/api/roster"));
    if(!registry) {
      setPeople(await api("/api/patients"));
      setEvents(await api("/api/security/events"));
    }
  }
  useEffect(()=>{load().catch(e=>setMessage(err(e)))},[registry,self]);

  async function run(form:HTMLFormElement,kind:string,member?:Member){
    if(busy)return;
    setBusy(true);
    setMessage("");
    const data=new FormData(form);
    const get=(name:string)=>value(data,name);
    const reason=get("reason");
    try{
      if(kind==="credential" && member) {
        const result=await api("/api/roster/"+encodeURIComponent(member.account),"POST",{
          generation:member.generation,action:get("action"),scope:get("scope"),days:Number(get("days")),reason
        });
        setMessage(member.account+" · "+result.state+". Sessions and previous reviews invalidated.");
      }else if(kind==="revoke"){
        const result=await api("/api/sessions/revoke","POST",{user:get("account"),reason,confirmed:true});
        if(get("account")===self){await logout();return}
        setMessage("Sessions revoked · "+result.revoked);
      }else if(kind==="merge"){
        await api("/api/patients/"+encodeURIComponent(get("source"))+"/merge","POST",{
          stage:get("stage"),source_name:get("source_name"),into:get("into"),source_label:get("source_label"),name:get("name"),second:get("second"),reason,confirmed:true
        });
        // Drop all cached patient state before staff can continue.
        await logout();
        return;
      }
      form.reset();
      await load();
    }catch(e){setMessage(err(e))}finally{setBusy(false)}
  }
  const reason=<label>Reason without patient details<input name="reason" minLength={20} maxLength={300} required /></label>;
  return <article className="governance">
    {registry && <button onClick={logout}>Sign out</button>}
    <h2>Fictional staff roster</h2>
    <p>{self} · Training permissions only. No professional licence or employment has been independently verified.</p>
    <p role="status">{message}</p>
    {members.map(m=><section key={m.account}>
      <h3>{m.account} · {m.expired && m.state==="simulation"?"expired":m.state}</h3>
      <p>{m.scope==="both"?"Review or issue":m.scope} · {m.valid_until? "Valid until "+new Date(m.valid_until*1000).toLocaleString():"No current authorization"} · Registry account {m.verified_by}</p>
      {registry && m.state!=="revoked" && <details>
        <summary>Manage {m.account}</summary>
        <form onSubmit={e=>{e.preventDefault();void run(e.currentTarget,"credential",m)}}>
          <label>Decision<select name="action" defaultValue="" required><option value="">Select decision</option><option value="verify_simulation">Confirm simulation membership</option><option value="suspend">Suspend</option><option value="revoke">Revoke permanently</option></select></label>
          <label>Permission<select name="scope" defaultValue={m.scope}><option value="issue">Issue</option><option value="review">Review</option><option value="both">Either role, on separate plans</option></select></label>
          <label>Validity in days<input name="days" type="number" min="1" max="90" defaultValue="30" required /></label>
          {reason}
          <label><input type="checkbox" required /> I checked this fictional assignment. This clears current sessions and reviews.</label>
          <button disabled={busy}>Save roster decision</button>
        </form>
      </details>}
    </section>)}
    {!registry && <>
      <details><summary>Revoke staff sessions</summary>
        <form onSubmit={e=>{e.preventDefault();void run(e.currentTarget,"revoke")}}>
          <label>Account<select name="account" required defaultValue=""><option value="">Choose account</option>{members.map(m=><option key={m.account}>{m.account}</option>)}</select></label>
          {reason}
          <label><input type="checkbox" required /> Sign out all sessions for the selected account</label>
          <button disabled={busy}>Confirm revocation</button>
        </form>
      </details>
      <details><summary>Resolve duplicate patient records</summary>
        {people.length<2?<p>Only one patient record is available in this clinic.</p>:
        <form onSubmit={e=>{e.preventDefault();void run(e.currentTarget,"merge")}}>
          {["source","into"].map(k=><label key={k}>{k==="source"?"Record to remove":"Record to keep"}<select name={k} defaultValue="" required>
            <option value="">Select record</option>{people.map(p=><option key={p.id} value={p.id}>{p.label} · {p.id.slice(-8)}</option>)}
          </select></label>)}
          <p>Two staff must independently check both names against one shared hospital number. The second check expires after ten minutes. Records with signed history stay separate.</p>
          <label>Merge step<select name="stage" defaultValue="request">
            <option value="request">Request independent check</option>
            <option value="confirm">Confirm a colleague’s request</option>
          </select></label>
          <label>Full name on record to remove<input name="source_name" required autoComplete="off"/></label>
          <label>Retype label of record to remove<input name="source_label" required autoComplete="off"/></label>
          <label>Full name of patient to keep<input name="name" required autoComplete="off"/></label>
          <label>Shared hospital number<input name="second" required autoComplete="off"/></label>
          {reason}
          <label><input type="checkbox" required /> I checked both records in person. Sign out after this step.</label>
          <button disabled={busy}>Submit duplicate check</button>
        </form>}
      </details>
      <details><summary>Authorization history</summary>
        {events.map((v,i)=><p key={i}>{new Date(v.at*1000).toLocaleString()} · {v.actor} · {v.event}</p>)}
      </details>
    </>}
  </article>;
}

import { useState } from "react";
import { api, err } from "./api";

type Returned = {
  id: string; deviceVerified: boolean; superseded: boolean;
  help: string[]; scores: string[][];
  intervention?: {id:number;actor:string;action:string;reason:string};
};

export default function Intervention({url, version, result, hold, refresh}:{
  url:string;version:number;result:Returned;hold?:boolean;refresh:()=>Promise<void>
}){
  const [busy,setBusy]=useState(false);
  const [error,note]=useState("");
  const last=result.intervention;
  if(!result.deviceVerified || !(result.help.length || result.scores.some(x=>x.length)))return null;
  async function record(form:HTMLFormElement){
    if(busy)return;
    const data=new FormData(form);
    setBusy(true);
    note("");
    try{
      await api(url+"/follow-up/"+result.id,"POST",{version,previous:last?.id??0,
        action:data.get("action"),reason:data.get("reason")});
      form.reset();
      await refresh();
    }catch(e){note(err(e))}finally{setBusy(false)}
  }
  return <>
    {last&&<p role="status">{last.actor} · {last.action.replaceAll("_"," ")} · {last.reason}</p>}
    {last?.action!=="review_complete"&&<details key={last?.id??0}>
      <summary>Record staff follow-up</summary>
      <p>Local record only. Staff must contact the person separately. This action cannot change the plan or notify a phone.</p>
      <form onSubmit={e=>{e.preventDefault();void record(e.currentTarget)}}>
        <label>Staff action<select name="action" required defaultValue="">
          <option value="">Choose an action</option>
          {!result.superseded&&!hold&&<option value="rehearse_again">Arrange another rehearsal</option>}
          <option value="escalate">Escalate for a staff check</option>
          {last&&<option value="review_complete">Mark review complete</option>}
        </select></label>
        <label>Follow-up note without identifiers<input name="reason" required minLength={20} maxLength={300} autoComplete="off"/></label>
        <button disabled={busy}>Save local follow-up</button>
      </form>
      {error&&<p role="alert">{error}</p>}
    </details>}
  </>;
}

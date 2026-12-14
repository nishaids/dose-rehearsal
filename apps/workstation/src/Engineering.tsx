import { useState } from "react";
import { api, err } from "./api";

type Item = {id:string;title:string;status:string;priority:string;risk:string;automated:string[];journey:string[]};
type Run = {name:string;outcome:string;at:string;passed?:number;failed?:number;skipped?:number;resolved_by?:string};
type Comparison = {scope:string;points:string;planned:string;links:string[][]};
type Data = {
  updated:string;items:Item[];totals:Record<string, number>;journeys:number;unresolved:number;
  runs:Run[];blockers:{id:string;impact:string;owner:string}[];competitors:Record<string,Comparison>;
  benchmark:{at:string;local:{exact:number;total:number;rows:number;populated:number;quoted:number;abstained:number};
    concurrentMs:{p95:number;n:number};mixed:{requestMs:{n:number;p95:number}}}
};
export default function Engineering({available}:{available?:Record<string,boolean>}) {
  const [info,set]=useState<Data>();
  const [message,note]=useState("");
  const [filter,choose]=useState("CRIT-");
  const [query,search]=useState("");
  const [status,select]=useState("");
  const selected=info?.items.filter(x=>x.id.startsWith(filter)&&(!status||x.status===status)&&
    (x.id+" "+x.title).toLowerCase().includes(query.trim().toLowerCase()))??[];
  const b=info?.benchmark;
  async function refresh(){
    note("Reading local records…");
    try{set(await api<Data>("/api/engineering"));note("")}
    catch(e){set(undefined);note(err(e))}
  }
  return <details className="engineering" onToggle={event=>{
    if(event.currentTarget.open&&!info)void refresh();
  }}>
    <summary>Engineering evidence</summary>
    <p role="status">{message}</p>
    {info&&b&&<>
      <h3>Fictional demonstration</h3>
      <p>Recorded {info.updated}. Engineering tests use synthetic examples. No clinical deployment authorization.</p>
      <dl>
        <dt>Original limitations verified</dt><dd>{info.items.filter(x=>x.id.startsWith("LIM-")&&x.status==="VERIFIED").length} / {info.items.filter(x=>x.id.startsWith("LIM-")).length} · {info.totals.engineering_verified}%</dd>
        <dt>Open critical risks</dt><dd>{info.unresolved}</dd>
        <dt>Records with a passing journey linked</dt><dd>{info.journeys} / {info.items.length}</dd>
        <dt>Clinical sign-offs</dt><dd>{info.totals.clinical_validation}%</dd>
        <dt>Production sign-offs</dt><dd>{info.totals.production_readiness}%</dd>
      </dl>
      <h3>Review the register</h3>
      <label>Register group<select value={filter} onChange={e=>choose(e.target.value)}>
        <option value="">All records</option>
        {Object.entries({"LIM-":"Original limitations","CRIT-":"Critical risks","BUG-":"Defects","GAP-":"Gaps","COMP-":"Comparisons"}).map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select></label>
      <label>Record status<select value={status} onChange={e=>select(e.target.value)}>
        <option value="">Any status</option>
        {[...new Set(info.items.map(x=>x.status))].sort().map(x=><option key={x}>{x}</option>)}
      </select></label>
      <label>Search records<input value={query} onChange={e=>search(e.target.value)}/></label>
      <p aria-live="polite">{selected.length} matching records</p>
      {selected.map(x=><details key={x.id}>
        <summary>{x.id} · {x.title} · {x.status.replaceAll("_"," ")}</summary>
        <p>{x.priority} · {x.risk}</p>
        <p>Automated checks · {x.automated.join(", ")||"None linked"}</p>
        <p>Journeys · {x.journey.join(", ")||"None linked"}</p>
      </details>)}
      <h3>Local extraction and workload</h3>
      <p>{b.local.exact} / {b.local.total} field matches across {b.local.rows} generated rows. {b.local.quoted} / {b.local.populated} populated fields have matching quotes. {b.local.abstained} rows flagged. Hosted comparison pending.</p>
      <p>Measured {b.at}. Concurrent reads p95 {b.concurrentMs.p95} ms ({b.concurrentMs.n} requests). Mixed staff workload p95 {b.mixed.requestMs.p95} ms ({b.mixed.requestMs.n} requests).</p>
      <h3>Provider configuration</h3>
      <p>Local switches only. No live authentication test.</p>
      {Object.entries(available??{}).map(([k,v])=><p key={k}>{k} · {v?"Configured":"Off"}</p>)}
      <details><summary>Test history</summary>
        {info.runs.map(r=><p key={r.name}><strong>{r.name} · {r.outcome}</strong> {r.at}
          {r.passed!==undefined&&(" · "+r.passed+" passed, "+r.failed+" failed, "+r.skipped+" skipped")}
          {r.resolved_by&&" · Rechecked by "+r.resolved_by}</p>)}
      </details>
      <details><summary>External blockers and device checks</summary>
        {info.blockers.map(x=><p key={x.id}>{x.id} · {x.impact} · {x.owner}</p>)}
      </details>
      <details><summary>Comparison sources</summary>
        <p>Weighted public documentation coverage. Denominators vary. No matched clinical comparison.</p>
        {Object.entries(info.competitors).map(([k,x])=><section key={k}>
          <h4>{k} · {x.points}</h4>{x.links.map(([label,url])=><p key={url}><a href={url} rel="noreferrer" target="_blank">{label}</a></p>)}
          <p>{x.scope}</p><p>Proposed check · {x.planned}</p>
        </section>)}
      </details>
      <button onClick={refresh}>Refresh records</button>
    </>}
  </details>
}

import {useState} from "react";
import {api,err} from "./api";

type Line = {
  product:{name:string; strength:string; unit:string; formulation:string; route:string}|null;
  amount:string;unit:string;times:string[];food:string|null;state:string;
  start?:string;end?:string;weekdays?:number[];
};
type Graph = {
  transitions:{line:string;previous?:Line;current:Line;changes:string[];flags:string[];
    identity?:{reason:string}}[];
  exercises:{line:string;concept:string;target:unknown}[];
};
function Regimen({entry}:{entry?:Line}){
  if(!entry)return <p>No previous line</p>;
  const p=entry.product;
  return <div>
    <strong>{p ? p.name+" · "+p.strength+" "+p.unit : "Identity unresolved"}</strong>
    <p>{p?.formulation} · {p?.route} · {entry.state}</p>
    {entry.state==="active" && <>
      <p>{entry.amount} {entry.unit} · {entry.times.join(", ")} {entry.food && " · "+entry.food+" food"}</p>
      <p>{entry.weekdays?.length===7?"Daily":entry.weekdays?.map(d=>["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][d-1]).join(", ")}
        {entry.start && " from "+entry.start} {entry.end && " through "+entry.end}</p>
    </>}
  </div>;
}

export default function TransitionReview({demo}:{demo:Graph}){
  const [custom,load]=useState<Graph>();
  const [status,note]=useState("");
  const [busy,wait]=useState(false);
  const graph=custom||demo;
  return <details className="transitionReview">
    <summary>Compare four fictional medicines</summary>
    <p>Training only. These exercise drafts require review. Interaction checks are unavailable. This comparison cannot be signed or change a patient record.</p>
    <label>Compare another fictional transition-v2 JSON file
      <input type="file" accept=".json" disabled={busy} onChange={async e=>{
        const file=e.target.files?.[0];
        if(!file)return;
        wait(true);load(undefined);note("Checking the comparison…");
        try{
          if(file.size>262144)throw Error("Choose a file under 256 KiB");
          const parsed=JSON.parse(await file.text());
          load(await api("/api/training/transitions","POST",parsed));
          note("Uploaded training comparison");
        }catch(error){note("Comparison rejected. Showing original example. "+err(error))}
        finally{wait(false)}
      }}/>
    </label>
    <p role="status">{status}</p>
    {graph.transitions.map(edge=><section key={edge.line}>
      <h3>{edge.changes.join(", ")} · {edge.current.state}</h3>
      <div className="grid2">
        <div><small>Previous</small><Regimen entry={edge.previous}/></div>
        <div><small>Current</small><Regimen entry={edge.current}/></div>
      </div>
      {edge.flags.includes("quarantine_product") && <p role="alert">Quarantine · {edge.identity?.reason || "Verify identity"}</p>}
      <p>{edge.flags.filter(flag=>flag!=="quarantine_product").map(flag=>flag.replaceAll("_"," ")).join(" · ")}</p>
      <details>
        <summary>Exercise drafts for staff</summary>
        <ul>{(graph.exercises ?? []).filter(x=>x.line===edge.line).map(x=>
          <li key={x.concept}>{x.concept} · {Array.isArray(x.target)? x.target.map(v=>v??"open").join(" / "):String(x.target)}</li>)}</ul>
      </details>
    </section>)}
  </details>
}

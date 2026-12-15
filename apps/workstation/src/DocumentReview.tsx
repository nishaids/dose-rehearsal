import {useState} from "react";
import {api} from "./api";

type Scan = {
  digest:string; text:string; parser:string; engine:string; uncertain:boolean;
  lines:{page:number; text:string; confidence:number; box:number[]}[];
  candidate:{fields:Record<string,string|number|null>; issues:string[];
    evidence:Record<string,{start:number; quote:string}[]>};
};
export type SourceDocument = {scan:Scan;by:string};

function Evidence({scan,by}:{scan:Scan;by?:string}) {
  return <section className="scanEvidence" aria-label="Document evidence">
    <p>{scan.engine} · {scan.parser} · {by ? "Transcription checked by "+by : "Awaiting transcription check"}</p>
    <p>OCR confidence is per line. Check each candidate against the original.</p>
    <ol>{scan.lines.map((line,i)=><li key={i}>
      Page {line.page} · {line.confidence}% · {line.text}
    </li>)}</ol>
    <dl>{Object.entries(scan.candidate.fields).map(([key,value])=>
      <div key={key}>
        <dt>{key}</dt><dd>{value ?? (["food","start","end"].includes(key)?"Unspecified":"Confirm")}
        {scan.candidate.evidence[key].map((span,i)=><small key={i}>Line {scan.text.slice(0,span.start).split("\n").length} · “{span.quote}”</small>)}</dd>
      </div>)}</dl>
    {scan.uncertain && <p role="alert">Retake this document. At least one line has low confidence.</p>}
    <p>{scan.candidate.issues.join(" · ")}</p>
    <p>Source fingerprint · {scan.digest.slice(0,16)} · Candidate values require separate plan review.</p>
  </section>;
}

export default function DocumentReview({url, version, saved, disabled, act, refresh}:{
  url:string;version:number;saved?:SourceDocument|null; disabled:boolean;
  act:(fn:()=>Promise<unknown>,success?:string)=>Promise<void>;refresh:()=>Promise<void>
}) {
  const [file,choose]=useState<File>();
  const [preview,show]=useState<{scan:Scan;signature:string}>();
  return <details className="scanPanel">
    <summary>{saved ? "Verified transcription and replacement" : "Scan a fictional prescription"}</summary>
    {saved && <Evidence {...saved}/>}
    <p>Local English OCR · JPEG, PNG or PDF · up to 3 pages and 4 MiB. Use only fictional records. The scan is discarded after reading.</p>
    <form onSubmit={e=>{
      e.preventDefault();
      if(!file)return;
      const body=new FormData();
      body.append("file",file);
      show(undefined);
      void act(async()=>show(await api(url+"/documents?version="+version+"&fictional=true","POST",body)));
    }}>
      <label>Prescription file<input type="file" required disabled={disabled} accept=".png,.jpg,.jpeg,.pdf" onChange={e=>{
        choose(e.target.files?.[0]); show(undefined);
      }}/></label>
      <label><input type="checkbox" required/> I have permission to process this fictional document.</label>
      <button disabled={disabled||!file||file.size>4194304}>Read document</button>
      {file && file.size>4194304 && <p role="alert">Choose a smaller file.</p>}
    </form>
    {preview && <>
      <Evidence scan={preview.scan}/>
      {!preview.scan.uncertain && <form autoComplete="off" onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        void act(async()=>{
          await api(url+"/documents/confirm","POST",{...preview,version,
            name:form.get("person"),second:form.get("identifier"),confirmed:true});
          await refresh();
        },"Source saved. Confirm each plan field again.");
      }}>
        <label>Patient name on record<input name="person" required maxLength={120}/></label>
        <label>Second patient identifier<input name="identifier" required maxLength={100}/></label>
        <label><input type="checkbox" required/> I compared every line with the original and checked the patient.</label>
        <p>This saves the transcription and its evidence, clears the plan fields and cancels prior draft review. Issued revisions stay unchanged.</p>
        <button disabled={disabled}>Save verified transcription</button>
      </form>}
    </>}
  </details>;
}

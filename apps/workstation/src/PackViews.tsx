import {api} from "./api";
import {useEffect, useState} from "react";

type Props = {
  url:string; version:number; disabled:boolean;
  act:(fn:()=>Promise<unknown>, success?:string)=>Promise<void>;
  refresh:()=>Promise<void>;
  saved?:{actor?:string; at?:number; views?:{
    label:{batch:string;expires:string};reference:string;
  }}|null;
};

function Side({side}:{side:"front"|"back"}){
  const [photo,set]=useState("");
  useEffect(()=>()=>{if(photo)URL.revokeObjectURL(photo)},[photo]);
  return <label>{side==="front"?"Front photograph":"Back photograph"}
    <input name={side} type="file" accept="image/jpeg,image/png" capture="environment" required
      onChange={e=>{const file=e.target.files?.[0];set(file?URL.createObjectURL(file):"")}}/>
    {photo && <img src={photo} alt={side+" preview"}/>}
  </label>;
}

export default function PackViews({url,version,disabled,act,refresh,saved}:Props){
  return <div className="packViews">
    {saved?.views && <>
      <div className="grid2">
        {["front","back"].map(side=><img key={side} src={url+"/pack-views/"+side+"?version="+version} alt={"Recorded "+side}/>)}
      </div>
      <p>{saved.views.reference} · {saved.views.label.batch} · expires {saved.views.label.expires}</p>
      <p>Checked by {saved.actor} · {new Date((saved.at||0)*1000).toLocaleString()}</p>
    </>}
    <details>
      <summary>Photograph the replacement pack</summary>
      <p>Fictional products only. Read both sides and compare the label with the order. A photo cannot establish identity. Once you save a pair, this case will always require paired photographs.</p>
      <form onSubmit={e=>{
        e.preventDefault();
        const data=new FormData(e.currentTarget), files=new FormData();
        for(const side of ["front","back"]) files.append(side,data.get(side) as File);
        const label={code:data.get("code"),batch:data.get("batch"),expires:data.get("expiry"),
          confirmed:true,legible:data.get("readable")==="yes"};
        files.append("label",new Blob([JSON.stringify(label)],{type:"application/json"}),"label.json");
        void act(async()=>{
          await api(url+"/pack-views?version="+version+"&fictional=true","POST",files);
          await refresh();
        },"Pack check recorded. Review the result before proceeding.");
      }}>
        <Side side="front"/><Side side="back"/>
        <label>Code on photographed pack<input name="code" required maxLength={48}/></label>
        <label>Batch<input name="batch" required maxLength={36} pattern="[A-Za-z0-9\\-]+"/></label>
        <label>Expiry date<input name="expiry" type="date" required/></label>
        <label>Can you verify both labels?
          <select name="readable" required><option value="">Choose</option>
          <option value="no">No, quarantine this pack</option>
          <option value="yes">Yes, the labels are legible</option></select></label>
        <label><input type="checkbox" required/> I checked the fictional code, brand, ingredient, formulation, strength and route against the training order.</label>
        <button disabled={disabled}>Record both views</button>
      </form>
    </details>
  </div>;
}

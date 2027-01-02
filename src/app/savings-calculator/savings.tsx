"use client";
import { useState } from "react";
import { apps } from "../app-catalog";
import { useLibrary } from "../shell";

const products = [...new Set(apps.map(app=>app[1]))];
const initial = (i:number) => ({product:products[i], bill:"", cost:""});
const amount = (s:string) => Math.round(Number(s)*100);
const valid = (s:string) => /^\d{1,9}(\.\d{1,2})?$/.test(s);
export function Savings() {
  const [rows,setRows] = useState([initial(0)]);
  const [once,setOnce] = useState("");
  const [code,setCode] = useState("INR");
  const {notice} = useLibrary();
  const money = (n:number) => new Intl.NumberFormat(code==="INR"?"en-IN":"en-US",{
    style:"currency",currency:code,minimumFractionDigits:0,maximumFractionDigits:2
  }).format(n/100);
  const monthly = rows.reduce((total,r)=>total+amount(r.bill)-amount(r.cost),0);
  const annual = monthly*12-amount(once);
  const ready = rows.every(r=>valid(r.bill)&&valid(r.cost)) && (!once||valid(once));
  const result = (n:number) => money(Math.abs(n))+(n<0?" extra cost":n>0?" saved":" difference");
  function change(i:number, field:keyof ReturnType<typeof initial>, value:string) {
    setRows(rows.map((r,j)=>j===i?{...r,[field]:value}:r));
  }
  return <>
    <div className="row">
      <label>Currency (no conversion)
        <select value={code} onChange={e=>setCode(e.target.value)}>
          {["INR","USD","EUR","GBP"].map(c=><option key={c}>{c}</option>)}
        </select>
      </label>
      <button onClick={()=>{setRows(["Notion","Postman","Miro"].map(product=>({...initial(0),product})).map((r,i)=>({...r,bill:["800","1000","700"][i],cost:"0"})));setOnce("0");setCode("INR");}}>Load example in INR</button>
      <button onClick={()=>{setRows([initial(0)]);setOnce("");}}>Reset</button>
    </div>
    {rows.map((row,i)=><article key={i}>
      <div className="costs">
        <label>Current software
          <select value={row.product} onChange={e=>change(i,"product",e.target.value)}>
            {products.map(p=><option key={p} disabled={rows.some((r,j)=>j!==i&&r.product===p)}>{p}</option>)}
          </select>
        </label>
        {(["bill","cost"] as const).map(field=><label key={field}>
          {field==="bill"?"Current / mo":"New / mo"}
          <input inputMode="decimal" maxLength={12} placeholder="0.00" value={row[field]} onChange={e=>change(i,field,e.target.value)}/>
        </label>)}
      </div>
      <div className="row">Consider
        {apps.filter(a=>a[1]===row.product).map(a=><a className="accent" key={a[0]} href={"https://"+a[4]} target="_blank" rel="noreferrer">{a[0]} ↗</a>)}
        {rows.length>1 && <button onClick={()=>setRows(rows.filter((_,j)=>j!==i))}>Remove {row.product}</button>}
      </div>
    </article>)}
    <div className="row">
      <button disabled={rows.length===products.length} onClick={()=>setRows([...rows,initial(products.findIndex(p=>!rows.some(r=>r.product===p)))])}>+ Add software</button>
      <label>One-time migration cost<input placeholder="Optional" value={once} maxLength={12} inputMode="decimal" onChange={e=>setOnce(e.target.value)}/></label>
    </div>
    <div className="tool-box" aria-live="polite">
      <h2>First-year estimate</h2>
      {ready ? <>
        <strong className="result">{result(annual)}</strong>
        <p>{result(monthly)} each month before migration. First year = 12 months of difference minus {money(amount(once))} in one-time costs.</p>
        <button onClick={async()=>{
          const text="My estimated first-year software switch: "+result(annual)+" · "+location.origin+"/savings-calculator";
          try {await navigator.clipboard.writeText(text);notice("Summary copied");}
          catch {notice("Select and copy the estimate above.");}
        }}>Copy estimate and link</button>
      </> : <p>Enter both monthly costs for every item. Use zero for free software, up to nine digits and two decimal places. Negative costs are invalid.</p>}
    </div>
    <small>Examples use hypothetical prices. Your inputs stay in this tab. Only the first-year total and a blank calculator link are copied.</small>
  </>;
}

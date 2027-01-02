"use client";
import Link from "next/link";
import { useState } from "react";
import { refineURL } from "../refine";
const plans = [
  {
    name: "Inventory app", match: /inventory|stock|warehouse|इन्वेंटरी|स्टॉक/i,
    stack: "Django admin → Django ORM → PostgreSQL",
    repos: ["django/django", "django-import-export/django-import-export"],
    steps: ["Create a product model with a unique SKU and quantity.", "Give staff a stock adjustment form and log each change.", "Import a sample CSV and check that duplicate SKUs fail."],
  },
  {
    name: "AI chatbot", match: /chatbot|chat bot|चैटबॉट|\brag\b|pdf|assistant/i,
    stack: "Streamlit → LlamaIndex → Document index",
    repos: ["streamlit/streamlit", "run-llama/llama_index"],
    steps: ["Index a small set of public documents.", "Connect a language model and show each answer with its source.", "Test five questions, including one the documents cannot answer."],
  },
  {
    name: "Python API", match: /\bapi\b|backend|एपीआई/i,
    stack: "FastAPI → SQLModel → SQLite",
    repos: ["fastapi/fastapi", "fastapi/sqlmodel"],
    steps: ["Define one resource and a request schema.", "Add create and list routes with a local database.", "Test invalid inputs and check the generated API docs."],
  },
  {
    name: "Web dashboard", match: /dashboard|analytics|website|वेबसाइट|डैशबोर्ड/i,
    stack: "Next.js → Recharts → JSON data",
    repos: ["vercel/next.js", "recharts/recharts"],
    steps: ["Start with a small JSON dataset.", "Plot one metric over time and add a date filter.", "Check empty results and test on a phone."],
  },
  {
    name: "Online store", match: /e-?commerce|shop|online store|दुकान/i,
    stack: "Django templates → Django views → PostgreSQL",
    repos: ["django/django","django-oscar/django-oscar"],
    steps: ["Create a catalogue with three products.", "Build a session cart and compute prices on the server.", "Simulate checkout and test unavailable stock."],
  },
  {
    name: "Python automation", match: /automation|automate|script|ऑटोमेशन/i,
    stack: "Python CLI → Requests → CSV report",
    repos: ["psf/requests","pallets/click"],
    steps: ["Choose one public data endpoint.", "Build a command that records a small sample in CSV.", "Add timeouts and test the command with missing data."],
  },
];
export function Planner(){
  const [text,setText]=useState("");
  const [idea,setIdea]=useState("");
  const [level,setLevel]=useState("Beginner");
  const [ram,setRam]=useState("8 GB");
  const [budget,setBudget]=useState("Free local prototype");
  const plan=plans.find(p=>p.match.test(idea));
  const local=budget==="Free local prototype";
  const small=ram==="4 GB"||ram==="8 GB";
  const chatbot=plan?.name==="AI chatbot";
  const stack=plan?.stack.replace("PostgreSQL",local||small?"SQLite":"PostgreSQL")
    .replace("Document index",local?"Local keyword index":"Document index") || "";
  const notes=[
    local?"Start locally without paid services. Check licenses and hosting costs before launch.":"Set a spending cap and test provider charges on a small sample before deploying.",
    small?"Use small fixtures and run one service at a time. Check each dependency’s memory requirements.":"Measure peak memory under a realistic workload before increasing data size.",
    level==="Beginner"?"First build one screen with sample data. Add integrations only after that works.":"Define a smoke test and set up repeatable builds before integrating services.",
  ];
  const steps=plan?.steps.map((s,i)=>chatbot&&local&&i===1?"Return matching document passages with citations. Add a model later if your hardware supports it.":s) || [];
  const download=[idea, level, ram, budget, stack, ...notes,...steps.map((s,i)=>(i+1)+". "+s),...plan?.repos.map(id=>"https://github.com/"+id) || []].join("\n\n");
  return <>
    <div className="row chips">{plans.map(p=><button key={p.name} aria-pressed={plan===p} onClick={()=>{setText(p.name);setIdea(p.name);}}>{p.name}</button>)}</div>
    <form className="tool-box" onSubmit={e=>{e.preventDefault();setIdea(text.trim());}}>
      <label>What do you want to build?
        <input required maxLength={200} placeholder="I need an inventory app for a small team" value={text} onChange={e=>{setText(e.target.value);setIdea("");}}/>
      </label>
      <div className="discover-list">
        <label>Experience<select value={level} onChange={e=>setLevel(e.target.value)}><option>Beginner</option><option>Experienced</option></select></label>
        <label>RAM<select value={ram} onChange={e=>setRam(e.target.value)}><option>4 GB</option><option>8 GB</option><option>16 GB or more</option></select></label>
        <label>Budget<select value={budget} onChange={e=>setBudget(e.target.value)}><option>Free local prototype</option><option>Paid services allowed</option></select></label>
      </div>
      <button className="primary" disabled={!text.trim()}>Build plan</button>
    </form>
    <div aria-live="polite">
      {idea && (plan?<article>
        <h2>{plan.name} · Starter architecture</h2>
        <div className="flow">{stack.split(" → ").map((s,i)=><div key={s}>{i>0?"→ ":""}<span>{s}</span></div>)}</div>
        {notes.map(n=><p key={n}>{n}</p>)}
        <h3>Development roadmap</h3>
        <ol className="step">{steps.map(s=><li key={s}>{s}</li>)}</ol>
        <h3>Reference projects</h3>
        <div className="row">{plan.repos.map(id=><Link key={id} className="btn" href={"/repository/"+id}>{id} ↗</Link>)}</div>
        <div className="row">
          <a className="btn primary" download="openscout-plan.txt" href={"data:text/plain;charset=utf-8,"+encodeURIComponent(download)}>Download plan</a>
          <Link className="btn" href={"/compare?repos="+plan.repos.join(",")+"&goal="+encodeURIComponent(plan.name)}>Compare repos</Link>
        </div>
      </article>:<p>No matching template yet. Choose a starter above or search GitHub for this idea.</p>)}
      {idea && <Link className="accent" href={refineURL(idea)}>Search related projects →</Link>}
    </div>
  </>;
}

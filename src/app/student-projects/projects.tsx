"use client";
import Link from "next/link";
import {useState} from "react";
const projects=[
  ["Weekend","Beginner","Python expense tracker","Python, CSV","trekhleb/learn-python","Read expenses from a file. Group by category. Test invalid values.","Add a monthly spending limit and show when it was crossed.","How would you avoid rounding errors with money?"],
  ["Mini project","Beginner","Campus events page","HTML, CSS, JavaScript","mdn/learning-area","List events from JSON. Filter by date. Check keyboard navigation.","Add calendar export with time zones.","How would you handle a cancelled event?"],
  ["Portfolio","Intermediate","Open-source activity dashboard","React, charts","recharts/recharts","Load public repository data. Plot updates. Handle empty responses.","Compare two projects over the same period.","Why can star counts be misleading?"],
  ["Hackathon","Intermediate","Lost and found API","Python, HTTP","fastapi/fastapi","Model an item. Add a search route. Test a claim with fictional data.","Add a moderation queue to protect contact details.","How do you prevent two people claiming the same item?"],
  ["AI / ML","Intermediate","Course notes assistant","Python, retrieval","run-llama/llama_index","Index public course notes. Retrieve relevant passages. Show the source page.","Build a test set that includes unanswerable questions.","How will you measure retrieval quality?"],
  ["Final year","Advanced","College inventory system","Django, SQL","django/django","Design staff roles. Implement stock movements. Audit concurrent updates.","Add an offline reconciliation report.","What prevents a negative stock balance?"],
  ["Security","Beginner","Secure coding checklist","HTTP, defensive design","OWASP/CheatSheetSeries","Choose a login flow. Map its controls. Document safe defaults for a sample app.","Add a checklist export with source references.","Which controls belong on the server?"],
];
export function Projects(){
  const [level,setLevel]=useState("All levels");
  return <>
    <div className="row chips">
      {["All levels","Beginner","Intermediate","Advanced"].map(l=><button key={l} aria-pressed={l===level} onClick={()=>setLevel(l)}>{l}</button>)}
    </div>
    <div className="discover-list">
      {projects.filter(p=>level==="All levels"||p[1]===level).map(([type,difficulty,name,skills,id,steps,extra,question])=>
        <article key={id}>
          <small>{type} · {difficulty}</small>
          <h2>{name}</h2>
          <strong>{skills}</strong>
          <ol className="step">{steps.split(". ").map(s=><li key={s}>{s}</li>)}</ol>
          <p><strong>Make it yours</strong> — {extra}</p>
          <p><strong>Interview practice</strong> — {question}</p>
          <a className="accent" href={"https://github.com/"+id}>{id} ↗</a>
          <div className="row"><Link className="btn" href={"/search?q="+encodeURIComponent(name)}>Related projects</Link></div>
        </article>)}
    </div>
  </>;
}

"use client";
import {useState} from "react";
import Link from "next/link";
import {Reality} from "../checks";
import {validId} from "../filters";
import {useResults} from "../cards";

function Report({id}:{id:string}){
  const {state,data}=useResults({id});
  if(state) return state;
  const repo=data?.results?.[0];
  if(!repo) return <p role="alert">Could not find that public repository.</p>;
  return <>
    <h2>{repo.repository}</h2>
    <Reality r={repo} expanded/>
    <div className="row">
      <Link className="btn" href={"/repository/"+repo.repository+"?alternatives=1"}>Find alternatives</Link>
      <Link className="btn" href="/best/ai-tools-for-8gb-ram">8 GB AI guide</Link>
    </div>
  </>;
}
export function Checker(){
  const [input,setInput]=useState("");
  const [id,setId]=useState("");
  const [error,setError]=useState(false);
  function check(raw:string){
    const value=raw.trim().replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i,"").replace(/[?#].*$/,"").replace(/\/$/,"").replace(/\.git$/i,"");
    setInput(raw);
    setError(!validId(value));
    setId(validId(value)?value:"");
  }
  return <>
    <form className="row" onSubmit={e=>{e.preventDefault();check(input);}}>
      <input className="grow" required maxLength={320} aria-label="Public GitHub repository" placeholder="GitHub URL or owner/repo" value={input} onChange={e=>{setInput(e.target.value);setId("");setError(false);}}/>
      <button className="primary">Check requirements</button>
    </form>
    <div className="row chips">{["ollama/ollama","django/django","vercel/next.js"].map(s=><button aria-pressed={id===s} key={s} onClick={()=>check(s)}>{s}</button>)}</div>
    {error && <p role="alert">Use a repository root such as https://github.com/django/django.</p>}
    {id && <Report id={id}/>}
  </>;
}

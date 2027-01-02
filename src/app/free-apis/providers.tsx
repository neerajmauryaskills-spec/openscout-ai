"use client";

import { useState } from "react";

const providers = [
  ["Google Gemini", "Create key", "Generate text or analyse images. Free access depends on model and region.", "https://aistudio.google.com/apikey", "https://ai.google.dev/gemini-api/docs/pricing"],
  ["Groq", "Create key", "Prototype chat and transcription. Free-plan limits vary by model and request size.", "https://console.groq.com/keys", "https://console.groq.com/docs/rate-limits"],
  ["Cloudflare Workers AI", "Set up token", "Run models in the cloud with a daily free allowance. REST requests need an account ID and token.", "https://developers.cloudflare.com/workers-ai/get-started/rest-api/", "https://developers.cloudflare.com/workers-ai/platform/pricing/"],
  ["NASA Open APIs", "Register for key", "Explore astronomy photos and space data. Request limits apply to your key.", "https://api.nasa.gov/", "https://api.nasa.gov/#getting-started"],
  ["Open-Meteo", "Try example", "Get current weather in Delhi. The free endpoint is rate limited and for non-commercial use.", "https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.21&current=temperature_2m", "https://open-meteo.com/en/pricing"],
  ["Wikipedia", "Try example", "Read an article summary as JSON. Follow Wikimedia usage and attribution rules.", "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=Open_source&format=json", "https://www.mediawiki.org/wiki/API:Main_page"],
];

export function Providers() {
  const [filter, setFilter] = useState("All APIs");
  return <>
    <div className="row chips" role="group" aria-label="Filter by access">
      {["All APIs","Free tier with key","No key"].map(label=>
        <button key={label} aria-pressed={filter===label} onClick={()=>setFilter(label)}>{label}</button>)}
    </div>
    <div className="discover-list">
      {providers.map(([name,action,description,url,docs])=>{
        const type = action==="Try example" ? "No key" : "Free tier with key";
        if(filter!=="All APIs" && filter!==type) return null;
        return <article key={name}>
          <small className="accent">{type}</small>
          <h2>{name}</h2>
          <p>{description}</p>
          <div className="row">
            <a className="btn primary" href={url} target="_blank" rel="noreferrer">{action} ↗</a>
            <a className="accent" href={docs} target="_blank" rel="noreferrer">Provider guide ↗</a>
          </div>
        </article>;
      })}
    </div>
  </>;
}

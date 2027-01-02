"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Check, Copy } from "lucide-react";
import { useLibrary } from "./shell";
import { guidePath, guides } from "./guides";
import { refineURL } from "./refine";
import { apps } from "./app-catalog";

export function Directory() {
  const [term, setTerm] = useState("");
  const { saved, change, ready } = useLibrary();
  const matches = apps.filter(app => app.join(" ").toLowerCase().includes(term.trim().toLowerCase()));
  return <>
    <p>Find an alternative by name or task. Hosting and premium features may cost extra.</p>
    <input aria-label="Search apps" type="search" placeholder="Try Notion, Postman or video…" value={term} onChange={e => setTerm(e.target.value)} />
    <div className="discover-list">
      {matches.map(([name, alt, use, id, site, license]) => (
        <article key={id}>
          <div className="between">
            <h2>{name}</h2>
            <button disabled={!ready} aria-pressed={saved.includes(id)} aria-label={"Save " + name} onClick={() => change("saved", id)}>
              <Bookmark fill={saved.includes(id) ? "currentColor" : "none"} />
            </button>
          </div>
          <small>Alternative to {alt}</small>
          <p>{use}</p>
          <div className="row">
            <a className="accent" href={"https://" + site} target="_blank" rel="noreferrer">Official site ↗</a>
            <Link href={"/repository/" + id}>Repo</Link>
            <a href={"https://github.com/" + id + "#license"} target="_blank" rel="noreferrer">{license || "Check license"}</a>
          </div>
        </article>
      ))}
    </div>
    {!matches.length && <p>No match in these 10 picks. <Link className="accent" href={refineURL(term)}>Search GitHub →</Link></p>}
  </>;
}

const rounds = [
  ["fastapi-vs-django", "A small team needs a stock dashboard with a staff login. Which Python framework would you pick?"],
  ["langchain-vs-llamaindex", "Your chatbot needs to cite a page in a PDF. Which library would you try first?"],
  ["postman", "Your team wants to review API collections in Git. Which Postman alternative would you pick?"],
  ["cursor", "You want to edit code from the terminal and review each commit. Which coding assistant would you choose?"],
  ["fastapi-vs-django", "A mobile team needs a typed JSON API. Which framework would you start with?"],
  ["langchain-vs-llamaindex", "Your assistant must choose between a calculator and a calendar. Which toolkit would you use?"],
  ["postman", "A teammate wants to test a public API without installing an app. Which tool would you suggest?"],
];
const dayNumber = () => Math.floor(Date.now() / 86400000);
const key = "scout:battle:";
function loadVote(day: number) {
  try {
    const [id, count] = (localStorage.getItem(key + day) || "").split("|");
    if (id && Number.isSafeInteger(+count) && +count > 0) return { id, count: +count };
  } catch { /* The game also works without storage. */ }
}

export function Battle() {
  const [day, setDay] = useState<number | null>(null);
  useEffect(() => {
    queueMicrotask(() => setDay(dayNumber()));
    const timer = setInterval(() => setDay(dayNumber()), 1000);
    return () => clearInterval(timer);
  }, []);
  return day === null ? <p>Loading today’s matchup…</p> : <Round key={day} day={day} />;
}

function Round({day}: {day: number}) {
  const [slug, question] = rounds[day % rounds.length];
  const guide = guides.find(g => g.slug === slug)!;
  const [vote, setVote] = useState(() => loadVote(day));
  const [message, setMessage] = useState("");
  const pick = guide.items.find(item => item.id === vote?.id);
  function choose(id: string) {
    if (vote || day !== dayNumber()) return;
    const current = loadVote(day);
    if (current) return setVote(current);
    const count = (loadVote(day - 1)?.count || 0) + 1;
    setVote({id, count});
    try {
      localStorage.setItem(key + day, id + "|" + count);
    } catch { setMessage("Storage unavailable. This pick lasts until you close the battle."); }
  }
  return <>
    <small>One pick per day · Resets at midnight UTC · Saved in this browser</small>
    <h2 className="discover-question">{question}</h2>
    <div className="discover-duel">
      {guide.items.map(item =>
        <button key={item.id} onClick={() => choose(item.id)} aria-pressed={vote?.id === item.id} disabled={!!vote && vote.id !== item.id}>
          {pick === item && <Check/>}{item.label.split(" for ")[0]}
        </button>
      )}
    </div>
    <div aria-live="polite">
      {vote && pick && <>
        <p className="accent">+20 XP · {vote.count} day streak · {vote.count * 20} streak XP</p>
        <strong>Your pick · {pick.label}</strong>
        <p>{guide.answer}</p>
        <div className="row">
          <Link className="btn primary" href={guidePath(guide)}>See the trade-offs →</Link>
          <button onClick={async () => {
            try {
              await navigator.clipboard.writeText(question + "\nI picked " + pick.label.split(" for ")[0] + ". " + location.origin + guidePath(guide));
              setMessage("Pick and guide link copied.");
            } catch { setMessage("Copy unavailable. Open the guide to share its link."); }
          }}><Copy/> Copy my pick</button>
        </div>
      </>}
      {message && <p>{message}</p>}
    </div>
  </>;
}

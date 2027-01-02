"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  TrendingUp,
  ArrowRight,
  SlidersHorizontal,
  Link2,
  Sparkles,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import curated from "../../data/curated.json";
import { recordAction } from "./signals";
import { Voice } from "./voice";
import { suggest } from "./feedback";
import { refineURL } from "./refine";
import { goals, rising, filters, periods, topics } from "./filters";
import { Results, Method } from "./cards";
import { useLibrary } from "./shell";
const examples = [
  "AI Coding Agents",
  "RAG Chatbots",
  "React Dashboards",
  "Python Automation",
  "AI SaaS Starters",
  "DevOps Tools",
];
const label = (s: string) =>
  s === "ai"
    ? "AI / ML"
    : s
        .replaceAll("-", " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .replace("Devops", "DevOps");
export function SearchBox({
  hero = false,
  q = "",
}: {
  hero?: boolean;
  q?: string;
}) {
  const { history, notice } = useLibrary();
  const box = useRef<HTMLInputElement>(null);
  const [prompt, showPrompt] = useState(false);
  const [idea, setIdea] = useState("");
  const [lang, setLang] = useState("");
  const [license, setLicense] = useState("");
  const phrase = [idea, lang, license].filter(Boolean).join(" ");
  useEffect(() => {
    const focus = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        box.current?.focus();
      }
    };
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  const router = useRouter();
  const run = (s: string, force = false) => {
    if (!s.trim()) return;
    const target = refineURL(s, force);
    if (target === "/search")
      return notice("Paste a public github.com/owner/repository URL.");
    if (
      /[\u0900-\u097f]/.test(s) &&
      !/[a-z]/i.test(
        new URL(target, location.origin).searchParams.get("q") || "",
      )
    )
      return notice("कोई तकनीकी शब्द जोड़ें, जैसे Python, चैटबॉट या वेबसाइट।");
    showPrompt(false);
    recordAction("search");
    router.push(target);
  };
  return (
    <>
      <form
        action="/search"
        className="searchbox"
        onSubmit={(e) => {
          e.preventDefault();
          run(String(new FormData(e.currentTarget).get("q")));
        }}
      >
        <Search aria-hidden="true" />
        <input
          ref={box}
          key={q}
          type="search"
          name="q"
          aria-label="Describe your project"
          placeholder="Try Photoshop, a task or GitHub URL"
          maxLength={500}
          required
          pattern=".*\S.*"
          defaultValue={q}
          list="suggestions"
          autoComplete="off"
        />
        <datalist id="suggestions">
          {[
            ...new Set([
              ...history,
              "Find an AI coding agent built with Python",
              ...examples,
            ]),
          ].map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
        <Voice
          done={(s) => {
            if (box.current) box.current.value = s;
            run(s, true);
          }}
        />
        <button
          className="bare refine"
          type="button"
          aria-expanded={prompt}
          onClick={() => {
            setIdea(box.current?.value || "");
            showPrompt(!prompt);
          }}
        >
          ✦ Prompt
        </button>

        <button className="primary">
          {hero ? "Explore Projects" : "Search"}{" "}
          <ArrowRight aria-hidden="true" />
        </button>
      </form>
      {prompt && (
        <div className="panel builder">
          <div className="between">
            <strong>Build a GitHub search prompt</strong>
            <button onClick={() => showPrompt(false)}>Close</button>
          </div>
          <div className="row">
            <input
              aria-label="Project prompt"
              placeholder="PDF chatbot, Cursor alternative…"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              maxLength={420}
            />
            <select
              aria-label="Preferred language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="">Any language</option>
              {filters.language.slice(0, -1).map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <select
              aria-label="Preferred license"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
            >
              <option value="">Any license</option>
              <option>MIT</option>
              <option>Apache-2.0</option>
            </select>
          </div>
          <div className="row chips">
            {[
              "PDF chatbot",
              "Cursor alternative",
              "Postman alternative",
              "React dashboard",
            ].map((x) => (
              <button key={x} onClick={() => setIdea(x)}>
                {x}
              </button>
            ))}
          </div>
          <div className="between">
            <span>{phrase}</span>
            <button
              className="primary"
              disabled={!idea.trim()}
              onClick={() => {
                const url = new URL(refineURL(idea, true), location.origin);
                if (url.pathname === "/search") {
                  if (lang) url.searchParams.set("language", lang);
                  if (license) url.searchParams.set("license", license);
                }
                showPrompt(false);
                recordAction("search");
                router.push(url.pathname + url.search);
              }}
            >
              ✦ Refine &amp; search
            </button>
          </div>
        </div>
      )}
      {hero && (
        <div className="chips row">
          <button
            onClick={() =>
              router.push(
                "/repository/" +
                  curated[Math.floor(Math.random() * curated.length)].repo,
              )
            }
          >
            Surprise me
          </button>
          <Link href="/alternatives/photoshop"><Sparkles aria-hidden="true" />Photoshop alternatives</Link>
          <Link href="/best/ai-tools-for-students">Student AI tools</Link>
          <Link href="/free-apis">Free APIs</Link>
          <Link href="/alternatives">All alternatives →</Link>
        </div>
      )}
    </>
  );
}
export function Goals({
  goal,
  pick,
}: {
  goal: string;
  pick: (g: string) => void;
}) {
  return (
    <div className="row chips">
      <strong>Building for:</strong>
      {goals.map((g, i) => (
        <button
          key={g}
          title={
            [
              "All matches",
              "Projects with documentation signals",
              "Active projects with documentation signals",
              "Permissive license signal. Verify terms before reuse.",
              "Docker or self-hosting topic",
            ][i]
          }
          aria-pressed={(goal || goals[0]) === g}
          onClick={() => pick(i ? g : "")}
        >
          {g}
        </button>
      ))}
    </div>
  );
}
export function Trending({ home = false }: { home?: boolean }) {
  const [goal, choose] = useState("");
  const [period, set] = useState(periods[1]);
  const [topic, pick] = useState("");
  return (
    <section>
      <div className="between">
        <h2>
          <TrendingUp aria-hidden="true" />
          {home
            ? "Trending GitHub Repositories"
            : "Popular recently created repositories"}
        </h2>
        <div className="row switch">
          {periods.map((p) => (
            <button key={p} aria-pressed={p === period} onClick={() => set(p)}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <p>
        {home ? "Popular recently created repositories · " : ""}
        {period === rising
          ? "Created 30–90 days ago"
          : "Created in the last " +
            [1, 7, 30][periods.indexOf(period)] +
            (period === "Today" ? " day" : " days")}
        , ranked by total stars.
      </p>
      {!home && (
        <div className="row chips">
          {[
            "",
            "ai",
            ...topics.slice(1, 3),
            ...topics.slice(4, 6),
            ...topics.slice(7, 10),
            "ai-agents",
            "rag",
          ].map((t) => (
            <button key={t} aria-pressed={topic === t} onClick={() => pick(t)}>
              {label(t) || "All"}
            </button>
          ))}
        </div>
      )}
      <Goals goal={goal} pick={choose} />
      <a className="more" href={suggest}>
        + Suggest Repo
      </a>
      <Results params={{ period, topic, goal }} limit={home ? 3 : 30} />
      {home ? (
        <Link className="more" href="/trending">
          Trending Repositories <ArrowRight aria-hidden="true" />
        </Link>
      ) : (
        <Method />
      )}
    </section>
  );
}
const names: Record<string, string> = {
  language: "Programming language",
  updated: "Last updated (push)",
  topic: "Topic",
};
export function SearchPage() {
  const p = useSearchParams();
  const query = p.get("q")?.trim() || "";
  const { ready, history, change, notice } = useLibrary();
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (ready && query && query.length <= 500 && history[0] !== query)
      change("history", query);
  }, [query, history, change, ready]);
  const router = useRouter();
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(p);
    if (value) next.set(key, value);
    else next.delete(key);
    router.push("/search?" + next, { scroll: false });
  };
  const params: Record<string, string> = {
    query,
    goal: p.get("goal") || "",
    period: p.get("gems") === "1" ? rising : "",
    hidden: p.get("hidden") === "1" ? "1" : "",
  };
  for (const k in filters)
    params[k] = p.get(k) || (k === "sort" ? "Best Match" : "");
  return (
    <>
      <SearchBox q={query} />
      {p.has("original") && (
        <div className="row chips">
          <strong>Refined: &quot;{query}&quot;</strong>
          {["topic", "language", "license"].map(
            (k) =>
              params[k] && (
                <span className="pill" key={k}>
                  {k} · {params[k]}
                </span>
              ),
          )}
          <small>From “{p.get("original")}”</small>
          <Link
            href={"/search?q=" + encodeURIComponent(p.get("original") || "")}
          >
            Use original
          </Link>
        </div>
      )}
      <Goals goal={params.goal} pick={(g) => update("goal", g)} />
      <div className="row chips">
        <button
          aria-pressed={!!params.hidden}
          onClick={() => update("hidden", params.hidden ? "" : "1")}
        >
          Hidden Gems · 10–500 stars
        </button>
        <button
          aria-pressed={!!params.period}
          onClick={() => update("gems", params.period ? "" : "1")}
        >
          {rising}
        </button>
        <a href={suggest}>+ Suggest Repo</a>
      </div>
      <div className="dashboard">
        <button
          className="mobile"
          aria-expanded={expanded}
          aria-controls="filters"
          onClick={() => setExpanded(!expanded)}
        >
          <SlidersHorizontal aria-hidden="true" />
          {expanded ? "Hide filters" : "Show filters"}
        </button>
        <form
          id="filters"
          className={"panel filters" + (expanded ? " expanded" : "")}
          action="/search"
          key={p.toString()}
        >
          <h2>
            <SlidersHorizontal aria-hidden="true" /> Filters
          </h2>
          {["goal", "gems", "hidden", "original"].map(
            (k) =>
              p.has(k) && (
                <input key={k} type="hidden" name={k} value={p.get(k) || ""} />
              ),
          )}
          <input type="hidden" name="q" value={query} />
          {Object.entries(filters).map(([k, values]) => (
            <label key={k}>
              {names[k] || label(k)}
              <select name={k} defaultValue={params[k]}>
                {k !== "sort" && <option value="">Any</option>}
                {values.map((v) => (
                  <option key={v} value={v}>
                    {k === "updated"
                      ? v === "1"
                        ? "Last 24 hours"
                        : v === "365"
                          ? "Last year"
                          : "Last " + v + " days"
                      : k === "stars"
                        ? Number(v).toLocaleString("en-US") + "+"
                        : k === "topic"
                          ? label(v)
                          : v}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button className="primary">Apply filters</button>
          <Link href={"/search?q=" + encodeURIComponent(query)}>
            Reset Filters
          </Link>
        </form>
        <div>
          <div className="between">
            <h2>Search results</h2>
            <button
              onClick={() =>
                navigator.clipboard
                  ?.writeText(location.href)
                  .then(() => notice("Search URL copied"))
                  .catch(() => notice("Copy the address from your browser.")) ??
                notice("Copy the address from your browser.")
              }
            >
              <Link2 aria-hidden="true" />
              Copy URL
            </button>
          </div>
          <p>
            GitHub filters public, non-fork repositories. The Active filter
            selects unarchived projects. Active badges require a push within 90
            days. Recently updated means pushed within 7 days. Other languages,
            GPL, BSD, Other and Unknown licenses and OpenScout ranking apply
            only to loaded candidates.
          </p>
          <Method />
          {query ||
          params.goal ||
          params.hidden ||
          params.period ||
          Object.keys(filters).some((k) => k !== "sort" && params[k]) ? (
            <Results params={params} />
          ) : (
            <p>Enter a technology or choose a filter to start.</p>
          )}
        </div>
      </div>
    </>
  );
}
export function History() {
  const { recent, history, change } = useLibrary();
  return (
    <>
      {[history, recent].map((list, i) =>
        list.length ? (
          <section key={i}>
            <div className="between">
              <h2>{i ? "Recently viewed" : "Recent searches"}</h2>
              <button onClick={() => change(i ? "recent" : "history")}>
                Clear
              </button>
            </div>
            <div className="chips row">
              {list.map((s) => (
                <Link
                  key={s}
                  href={
                    i
                      ? "/repository/" + s
                      : "/search?q=" + encodeURIComponent(s)
                  }
                >
                  {s}
                </Link>
              ))}
            </div>
          </section>
        ) : null,
      )}
    </>
  );
}

"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  TrendingUp,
  ArrowRight,
  SlidersHorizontal,
  Link2,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { filters, periods, topics } from "./filters";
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
  const { history } = useLibrary();
  return (
    <>
      <form action="/search" className="searchbox">
        <Search aria-hidden="true" />
        <input
          key={q}
          type="search"
          name="q"
          aria-label="Describe your project"
          placeholder="Describe what you want to build..."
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
        <button className="primary">
          {hero ? "Explore Projects" : "Search"}{" "}
          <ArrowRight aria-hidden="true" />
        </button>
      </form>
      {hero && (
        <div className="chips row">
          {examples.map((t, i) => (
            <Link key={t} href={"/search?q=" + encodeURIComponent(t)}>
              {!i && <Sparkles aria-hidden="true" />}
              {t}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
export function Trending({ home = false }: { home?: boolean }) {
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
        {home ? "Popular recently created repositories · " : ""}Created in the
        last {[1, 7, 30][periods.indexOf(period)]}{" "}
        {period === "Today" ? "day" : "days"}, ranked by total stars.
      </p>
      {!home && (
        <div className="row chips">
          {[
            "",
            "ai",
            ...topics.slice(1, 3),
            ...topics.slice(4, 6),
            ...topics.slice(7, 10),
          ].map((t) => (
            <button key={t} aria-pressed={topic === t} onClick={() => pick(t)}>
              {label(t) || "All"}
            </button>
          ))}
        </div>
      )}
      <Results params={{ period, topic }} limit={home ? 3 : 30} />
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
  const params: Record<string, string> = { query };
  for (const k in filters)
    params[k] = p.get(k) || (k === "sort" ? "Best Match" : "");
  return (
    <>
      <SearchBox q={query} />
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
            GitHub filters public, non-fork repositories. Active means
            unarchived (default). Recently updated means pushed within 7 days.
            Other languages, GPL, BSD, Other and Unknown licenses and OpenScout
            ranking apply only to loaded candidates.
          </p>
          <Method />
          {query ||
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

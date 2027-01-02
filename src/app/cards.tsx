"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import {
  Star,
  GitFork,
  Bookmark,
  GitCompare,
  Github,
  ArrowUpRight,
  Scale,
  Clock,
} from "lucide-react";
import { ShareCard } from "./share-card";
import { recordAction } from "./signals";
import { ProjectTools } from "./tools";
import { useLibrary } from "./shell";
import type { Repo } from "./api/search/github";
export type { Repo };
import { origin } from "./site";
import { refineURL } from "./refine";
import curated from "../../data/curated.json";
type Reply = {
  releases?: { tag: string; date: string; url: string }[];
  branch?: string;
  path?: string;
  results: Repo[];
  message?: string;
  error?: string;
  partial?: boolean;
  text?: string;
};
type RequestEntry = {
  controller: AbortController;
  refs: number;
  promise: Promise<Reply>;
  data?: Reply;
  until: number;
};
const cache = new Map<string, RequestEntry>();
function request(body: string) {
  const hit = cache.get(body);
  if (hit && hit.until > Date.now()) return hit;
  const controller = new AbortController();
  const entry: RequestEntry = {
    controller,
    refs: 0,
    until: Date.now() + 90000,
    promise: fetch("/api/search", {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
    })
      .then((res) => res.json())
      .catch(() => ({
        results: [],
        error: "Connection failed. Check your network.",
      }))
      .then((data) => {
        if (!data.error) entry.data = data;
        else if (cache.get(body) === entry) cache.delete(body);
        return data;
      }),
  };
  if (cache.size >= 80) cache.delete(cache.keys().next().value!);
  cache.set(body, entry);
  return entry;
}
function cached(body: string) {
  const hit = cache.get(body);
  return hit && hit.until > Date.now() ? hit.data : undefined;
}
export function useResults(params: object | null) {
  const body = params ? JSON.stringify(params) : "";
  const [response, set] = useState<{ body: string; data: Reply }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!body) return;
    const entry = request(body);
    entry.refs++;
    let active = true;
    entry.promise.then((data) => {
      if (active) set({ body, data });
    });
    return () => {
      active = false;
      entry.refs--;
      setTimeout(() => {
        if (!entry.refs && !entry.data) {
          if (cache.get(body) === entry) cache.delete(body);
          entry.controller.abort();
        }
      }, 150);
    };
  }, [body, attempt]);
  const data = response?.body === body ? response.data : cached(body);
  const state = !data ? (
    <Skeleton />
  ) : data.error ? (
    <div className="panel" role="alert">
      {data.error}{" "}
      <button
        onClick={() => {
          set(undefined);
          retry(attempt + 1);
        }}
      >
        Retry
      </button>
    </div>
  ) : data.message ? (
    <p className="panel">{data.message}</p>
  ) : null;
  return { data, state };
}
export function Skeleton() {
  return (
    <div className="grid" aria-label="Loading repositories" aria-busy="true">
      {[1, 2, 3].map((i) => (
        <div className="panel pulse" key={i}>
          <i />
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}
export function Results({
  params,
  limit = 30,
  omit,
}: {
  params: Record<string, string>;
  limit?: number;
  omit?: string;
}) {
  const { data, state } = useResults(params);
  if (state) return state;
  const rows = data?.results
    .filter((r) => r.repository !== omit)
    .slice(0, limit);
  return (
    <>
      {data?.partial && (
        <p>GitHub returned partial results. Retry later for more matches.</p>
      )}
      {rows?.length ? (
        <div className="grid">
          {rows.map((r) => (
            <Card
              r={r}
              key={r.repository}
              query={params.query}
              against={omit}
            />
          ))}
        </div>
      ) : (
        <div className="panel">
          <strong>No matches for these filters</strong>
          <p>Try a related category or broaden your search.</p>
          <div className="row chips">
            {[
              ...new Set([
                (params.topic === "ai"
                  ? "artificial-intelligence"
                  : params.topic === "data-science"
                    ? "machine-learning"
                    : params.topic) ||
                  new URL(
                    refineURL(params.query || ""),
                    origin,
                  ).searchParams.get("topic") ||
                  "developer-tools",
                "ai-agents",
                "cybersecurity",
              ]),
            ].map((t) => (
              <Link key={t} href={"/category/" + t}>
                {t}
              </Link>
            ))}
            <Link href={refineURL(params.query || "developer tools", true)}>
              ✦ Refine
            </Link>
            <Link href="/search?gems=1">Show Rising Gems</Link>
            <Link href="/search">Reset Filters</Link>
          </div>
        </div>
      )}
    </>
  );
}
export const score = (value: number | null) =>
  value == null ? "—" : value + "/100";
export function Method() {
  return (
    <details>
      <summary>How scoring works</summary>
      <p>
        Health uses activity, documentation signals, license, stars and archive
        status. Fit shows the share of your terms found in GitHub metadata.{" "}
        <Link className="accent" href="/methodology">
          Review the weights
        </Link>
      </p>
    </details>
  );
}
export function Avatar({ r }: { r: Repo }) {
  const [failed, set] = useState("");
  const owner = r.repository.split("/")[0];
  return r.avatar && failed !== r.avatar ? (
    <Image
      unoptimized
      width={42}
      height={42}
      alt={owner + " GitHub avatar"}
      src={r.avatar}
      onError={() => set(r.avatar || "")}
    />
  ) : (
    <span className="initials" aria-label={owner}>
      {owner.slice(0, 2).toUpperCase()}
    </span>
  );
}
export function verdict(r: Repo) {
  if (r.archived)
    return "you need a historical reference. This repository is archived.";
  if (r.hints.includes("Self-hostable"))
    return "you want to explore self-hosting. Check the deployment guide first.";
  if (r.evidence_found.length)
    return (
      "you need " +
      r.evidence_found.slice(0, 3).join(", ") +
      " and can verify these metadata matches."
    );
  return (
    "you want " +
    (r.language ? "a " + r.language + " example" : "a reference project") +
    " with " +
    (r.category === "Permissive"
      ? "a permissive license"
      : r.maintenance === "Active"
        ? "recent commits"
        : "a history you can inspect") +
    "."
  );
}
function QuickTry({ r }: { r: Repo }) {
  const { data } = useResults({ id: r.repository, readme: true });
  // Only surface simple, single-line examples from fenced README code.
  const lines = Array.from(
    (data?.text || "").matchAll(
      /^```(?:bash|sh|shell|console|zsh)?[ \t]*\r?\n([\s\S]*?)^```/gm,
    ),
    (m) => m[1],
  )
    .join("\n")
    .split("\n");
  const command = lines
    .map((s) => s.trim().replace(/^\$ /, ""))
    .find(
      (s) =>
        /^(?:npm (?:ci|install|start|run dev)|pip3? install|python -m pip install|go (?:run|install)|cargo (?:run|install|build)|docker (?:run|compose up)|pnpm (?:install|dev)|yarn(?: install)?)(?: [\w@./:-]+)*$/.test(
          s,
        ) && s.length < 140,
    );
  return (
    <>
      <small>
        {command
          ? "Quick try · README example, review before running"
          : "Quick try · clone first, then check the README"}
      </small>
      <pre>{command || "git clone " + r.github_url + ".git"}</pre>
    </>
  );
}
export function Card({
  r,
  query = "",
  detail = false,
  against,
}: {
  r: Repo;
  query?: string;
  detail?: boolean;
  against?: string;
}) {
  const { saved, compare, change, stack } = useLibrary();
  const id = r.repository;
  const [owner, name] = id.split("/");
  const href =
    "/repository/" + id + (query ? "?q=" + encodeURIComponent(query) : "");
  const selected = compare.includes(id);
  const stored = saved.includes(id);
  return (
    <article className="panel card">
      <div className="row">
        <Avatar r={r} />
        <div className="grow">
          <Link className="name" href={href}>
            {name}
          </Link>
          <small>{owner}</small>
        </div>
        <button
          className="bare"
          aria-label={
            stored ? "Remove " + id + " from saved projects" : "Save " + id
          }
          title={stored ? "Remove saved repository" : "Save"}
          aria-pressed={stored}
          onClick={() => {if (!stored) recordAction("save"); change("saved", id);}}
        >
          <Bookmark
            aria-hidden="true"
            fill={stored ? "currentColor" : "none"}
          />
        </button>
      </div>
      <p className={detail ? "" : "clamp"}>
        {r.description || "No description provided."}
      </p>
      <div className="row tags">
        {r.topics.slice(0, detail ? 30 : 3).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <div className="row stats">
        <span>
          <i />
          {r.language || "Unknown"}
        </span>
        <span title="Stars">
          <Star role="img" aria-label="Stars" />
          {r.stars.toLocaleString("en-US")}
        </span>
        <span title="Forks">
          <GitFork role="img" aria-label="Forks" />
          {r.forks.toLocaleString("en-US")}
        </span>
      </div>
      <div className="row stats">
        <span>
          <Scale role="img" aria-label="License" />
          {r.license}
        </span>
        <span>
          <Clock aria-hidden="true" />
          Updated {r.updated.slice(0, 10)}
        </span>
      </div>
      <div className="row tags signals">
        {(r.curated || curated.some((c) => c.repo === id)) && (
          <span>Curated</span>
        )}
        <span>{r.maintenance}</span>
        <span>{r.category}</span>
        {[...r.hints, ...r.tools].map((t) => (
          <span
            title="Inferred from language, description or topics. Verify the README."
            key={t}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="between">
        <strong>Repo Health {score(r.health)}</strong>
        {r.relevance !== null && (
          <small>Requirement Fit {score(r.relevance)}</small>
        )}
      </div>
      <progress max="100" value={r.health} aria-label="Repo health" />
      <details className="why">
        <summary>Why {r.health}?</summary>
        {Object.entries(r.points).map(([k, v]) => (
          <small key={k}>
            {k} +{v}
          </small>
        ))}
        {r.relevance !== null && (
          <p>
            Requirement fit · {r.evidence_found.length} of{" "}
            {r.evidence_found.length + r.not_verified.length} terms found
          </p>
        )}
      </details>
      {detail && (
        <>
          <p>
            <strong>Pick this if… </strong>
            {verdict(r)}
          </p>
          <QuickTry r={r} />
        </>
      )}
      {against && (
        <Link className="accent" href={"/compare?repos=" + against + "," + id}>
          Compare vs {name}
        </Link>
      )}
      <ProjectTools r={r} query={query} />
      <div className="row actions">
        <ShareCard id={id} detail={r.description || r.language || id} badge={"★ "+r.stars.toLocaleString("en-US")+" · "+r.license}/>
        {!detail && (
          <Link href={href}>
            View Details <ArrowUpRight aria-hidden="true" />
          </Link>
        )}
        <button
          aria-pressed={stack.includes(id)}
          onClick={() => change("stack", id)}
        >
          {stack.includes(id) ? "− Stack" : "+ Stack"}
        </button>
        <button aria-pressed={selected} onClick={() => change("compare", id)}>
          <GitCompare aria-hidden="true" />
          {selected ? "Remove" : "Compare"}
        </button>
        <a
          href={r.github_url}
          aria-label={"View " + id + " on GitHub"}
          title="View on GitHub"
        >
          <Github aria-hidden="true" />
          {detail ? "View on GitHub" : null}
        </a>
      </div>
    </article>
  );
}

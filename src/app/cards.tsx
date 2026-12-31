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
import { useLibrary } from "./shell";
import type { Repo } from "./api/search/github";
export type { Repo };
type Reply = {
  results: Repo[];
  message?: string;
  error?: string;
  partial?: boolean;
  text?: string;
};
export function useResults(params: object | null) {
  const body = params ? JSON.stringify(params) : "";
  const [response, set] = useState<{ body: string; data: Reply }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!body) return;
    const abort = new AbortController();
    fetch("/api/search", {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json" },
      signal: abort.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (!abort.signal.aborted) set({ body, data });
      })
      .catch(() => {
        if (!abort.signal.aborted)
          set({
            body,
            data: {
              results: [],
              error: "Connection failed. Check your network.",
            },
          });
      });
    return () => abort.abort();
  }, [body, attempt]);
  const data = response?.body === body ? response.data : undefined;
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
            <Card r={r} key={r.repository} query={params.query} />
          ))}
        </div>
      ) : (
        <p className="panel">
          No matches in this set. Try a broader term, time window or fewer
          filters.
        </p>
      )}
    </>
  );
}
export const score = (value: number | null) =>
  value == null ? "Not evaluated" : value + "/100";
export function Method() {
  return (
    <details>
      <summary>How the OpenScout Score works</summary>
      <p>
        OpenScout weighs matched query terms (40%), last push (20%),
        documentation metadata (15%), logarithmic star count (10%), identified
        license (10%) and repository status (5%). Documentation starts at 20
        points, plus 45 for a description and 35 for topics. README content is
        excluded. Scores require a query and are independent of GitHub. Activity
        and popularity do not guarantee security or production readiness.
      </p>
    </details>
  );
}
export function Card({
  r,
  query = "",
  detail = false,
}: {
  r: Repo;
  query?: string;
  detail?: boolean;
}) {
  const { saved, compare, change } = useLibrary();
  const id = r.repository;
  const [owner, name] = id.split("/");
  const href =
    "/repository/" + id + (query ? "?q=" + encodeURIComponent(query) : "");
  const selected = compare.includes(id);
  const stored = saved.includes(id);
  return (
    <article className="panel card">
      <div className="row">
        <Image
          unoptimized
          width={42}
          height={42}
          alt={owner + " GitHub avatar"}
          src={"https://github.com/" + owner + ".png?size=84"}
        />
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
          onClick={() => change("saved", id)}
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
      <small>
        OpenScout Score · <strong>{score(r.openscout_score)}</strong>
      </small>
      <div className="row actions">
        {!detail && (
          <Link href={href}>
            View Details <ArrowUpRight aria-hidden="true" />
          </Link>
        )}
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

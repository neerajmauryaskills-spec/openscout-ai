"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useLibrary } from "./shell";
import {
  Avatar,
  verdict,
  Card,
  Method,
  Results,
  Skeleton,
  score,
  useResults,
  type Repo,
} from "./cards";
import { Reality, ReadmeSummary } from "./checks";
import { ReadmeBody } from "./readme";
import { Copy, promptFor } from "./share";
import { validId } from "./filters";
function Readme({ id }: { id: string }) {
  const { state, data } = useResults({ id, readme: true });
  return (
    state || (
      <>
        <p>README · up to 40,000 characters</p>
        <ReadmeSummary text={data?.text || ""} />
        <ReadmeBody
          id={id}
          branch={data?.branch}
          path={data?.path}
          text={data?.text || "Empty README"}
        />
      </>
    )
  );
}
export function Repository({ initial }: { initial: Repo | null }) {
  const params = useParams<{ owner: string; repo: string }>();
  const id = params.owner + "/" + params.repo;
  const search = useSearchParams();
  const query = search.get("q") || "";
  const { state, data } = useResults(initial ? null : { id, query });
  const r = initial ?? data?.results?.[0];
  const { ready, change, recent } = useLibrary();
  const [tab, set] = useState(
    search.get("alternatives") === "1" ? "Similar Projects" : "Overview",
  );
  useEffect(() => {
    if (ready && r && recent[0] !== r.repository)
      change("recent", r.repository);
  }, [ready, r, recent, change]);
  if (!r) return state;
  return (
    <>
      <Card r={r} detail query={query} />
      <Reality r={r} />
      <div className="chips row">
        {["Overview", "README", "Analysis", "Similar Projects"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Overview" ? (
        <div className="panel">
          <h2>Repository metadata</h2>
          <p>
            {r.archived ? "Archived" : "Unarchived"} · Last push{" "}
            {r.pushed.slice(0, 10)} · {r.issues} open issues including pull
            requests · Activity {r.activity}/100
          </p>
          <a href={r.github_url}>{r.github_url}</a>
        </div>
      ) : tab === "README" ? (
        <Readme key={r.repository} id={r.repository} />
      ) : tab === "Analysis" ? (
        <div className="panel">
          <h2>OpenScout analysis</h2>
          <p>Requirement · {query || "No search requirement"}</p>
          <p>
            Matched terms · {r.evidence_found.join(", ") || "None"}
            <br />
            Unverified · {r.not_verified.join(", ") || "None"}
          </p>
          <p>
            Relevance {score(r.relevance)} · Community {score(r.community)} ·
            Documentation metadata {score(r.documentation)}
          </p>
          {r.why_recommended.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      ) : (
        <p>Explore similar projects below.</p>
      )}
      <section id="alternatives">
        <h2>Alternatives to {r.repository.split("/")[1]}</h2>
        <Results
          limit={tab === "Similar Projects" ? 12 : 3}
          omit={r.repository}
          params={
            r.topics.length
              ? { query: r.topics[0], sort: "Most Stars" }
              : { query: r.language || r.repository.split("/")[1] }
          }
        />
      </section>
      <Method />
      <p>
        Popularity and activity cannot establish security or production
        readiness.
      </p>
    </>
  );
}
function SavedItem({ id }: { id: string }) {
  const { change } = useLibrary();
  const { state, data } = useResults({ id });
  return data?.results?.[0] ? (
    <Card r={data.results[0]} />
  ) : (
    <div>
      {id}
      {state}
      {data?.error && (
        <button onClick={() => change("saved", id)}>Remove</button>
      )}
    </div>
  );
}
const folders = [
  "Instagram Finds",
  "Cybersecurity",
  "Next Project",
  "Hackathon",
];
type Notes = Record<string, { folder: string; note: string }>;
export function Saved() {
  const { ready, saved: ids, notice } = useLibrary();
  const [notes, update] = useState<Notes>({});
  const [folder, choose] = useState("");
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("scout:notes") || "{}");
      if (stored && typeof stored === "object")
        queueMicrotask(() => update(stored));
    } catch {
      notice("Could not read saved notes");
    }
  }, [notice]);
  const saved = ids.filter((id) => !folder || notes[id]?.folder === folder);
  function edit(id: string, field: string, value: string) {
    const next = {
      ...notes,
      [id]: { ...(notes[id] ?? { folder: "", note: "" }), [field]: value },
    };
    update(next);
    try {
      localStorage.setItem("scout:notes", JSON.stringify(next));
    } catch {
      notice("Notes will only last this visit");
    }
  }
  const [offset, set] = useState(0);
  const start = offset >= saved.length ? 0 : offset;
  return (
    <>
      <p>Stored in this browser. Repository details refresh from GitHub.</p>
      <div className="row chips">
        {["", ...folders].map((f) => (
          <button
            key={f}
            aria-pressed={f === folder}
            onClick={() => {
              choose(f);
              set(0);
            }}
          >
            {f || "All folders"}
          </button>
        ))}
      </div>
      {!ready ? (
        <Skeleton />
      ) : !saved.length ? (
        <Empty />
      ) : (
        <>
          <div className="grid">
            {saved.slice(start, start + 3).map((id) => (
              <div key={id}>
                <SavedItem id={id} />
                <div className="panel note">
                  <select
                    aria-label={"Folder for " + id}
                    value={notes[id]?.folder || ""}
                    onChange={(e) => edit(id, "folder", e.target.value)}
                  >
                    <option value="">No folder</option>
                    {folders.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                  <input
                    aria-label={"Personal note for " + id}
                    placeholder="Add a private note…"
                    maxLength={240}
                    value={notes[id]?.note || ""}
                    onChange={(e) => edit(id, "note", e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="row">
            {start > 0 && (
              <button onClick={() => set(start - 3)}>Previous</button>
            )}
            {start + 3 < saved.length && (
              <button onClick={() => set(start + 3)}>Next</button>
            )}
          </div>
        </>
      )}
    </>
  );
}
function Empty() {
  return (
    <div className="panel">
      Choose repositories on project cards to build your list.{" "}
      <Link className="more" href="/trending">
        Browse trending projects
      </Link>
    </div>
  );
}
const rows: [string, (r: Repo) => string | number][] = [
  ["Description", (r) => r.description || "Unavailable"],
  ["Primary language", (r) => r.language || "Unknown"],
  ["Stars", (r) => r.stars],
  ["Forks", (r) => r.forks],
  ["Open issues (incl. PRs)", (r) => r.issues],
  ["License", (r) => r.license],
  ["Last updated", (r) => r.updated.slice(0, 10)],
  ["Last push", (r) => r.pushed.slice(0, 10)],
  ["Archived", (r) => (r.archived ? "Yes" : "No")],
  ["Topics", (r) => r.topics.join(", ") || "None"],
  ["Repo Health", (r) => r.health],
  ["Maintenance", (r) => r.maintenance],
  ["License category", (r) => r.category],
  ["Pick this if…", verdict],
  ["Activity signal", (r) => score(r.activity)],
  ["Community signal", (r) => score(r.community)],
  [
    "Documentation evidence",
    (r) =>
      [r.description && "Description", r.topics.length > 0 && "Topics"]
        .filter(Boolean)
        .join(", ") || "None",
  ],
];
export function Matrix({
  ids,
  query,
  byStars = false,
  share = false,
}: {
  ids: string[];
  query: string;
  byStars?: boolean;
  share?: boolean;
}) {
  const a = useResults({ id: ids[0], query }),
    b = useResults({ id: ids[1], query }),
    c = useResults(ids[2] ? { id: ids[2], query } : null),
    d = useResults(ids[3] ? { id: ids[3], query } : null);
  const replies = [a, b, c, d].slice(0, ids.length);
  const repos = replies.flatMap((x) => x.data?.results || []);
  if (byStars) repos.sort((a, b) => b.stars - a.stars);
  if (repos.length !== ids.length)
    return (
      <>
        {replies.map(
          (x, i) =>
            x.state && (
              <div key={ids[i]}>
                {ids[i]}
                {x.state}
              </div>
            ),
        )}
      </>
    );
  const markdown = () =>
    [
      "| Repo | Health | Fit | License | Status | Stars | Last Updated |",
      "| --- | --- | --- | --- | --- | --- | --- |",
      ...repos.map(
        (r) =>
          "| " +
          [
            r.repository,
            r.health,
            r.relevance ?? "—",
            r.license,
            r.maintenance,
            r.stars,
            r.updated.slice(0, 10),
          ].join(" | ") +
          " |",
      ),
    ].join("\n");
  const best = (f: (r: Repo) => number) =>
    repos
      .filter((r) => f(r) === Math.max(...repos.map(f)))
      .map((r) => r.repository)
      .join(", ");
  return (
    <>
      {share && (
        <div className="row chips">
          <Copy label="Copy Share Link" text={() => location.href} />
          <Copy label="Copy Markdown Table" text={markdown} />
          <Copy
            label="Copy Starter Prompt"
            text={() => promptFor(ids, query)}
          />
        </div>
      )}
      <div className="grid">
        {[
          [
            "Strongest match · term coverage",
            repos[0].relevance === null
              ? "Add a goal to measure fit"
              : best((r) => r.relevance ?? 0),
          ],
          ["Community adoption · most stars", best((r) => r.stars)],
          [
            "Most recently updated · GitHub timestamp",
            best((r) => Date.parse(r.updated)),
          ],
        ].map(([title, value]) => (
          <div className="panel" key={title}>
            <small>{title}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <details>
        <summary>Stack compatibility checks</summary>
        <p>
          {repos.some((r) => r.archived)
            ? "Includes an archived project. Review maintenance risk."
            : "No archived repositories in this selection."}
        </p>
        <p>
          {new Set(repos.map((r) => r.language)).size > 1
            ? "Multiple languages. Plan how components exchange data."
            : "Check runtime versions and dependencies for conflicts."}
        </p>
        <p>
          Runtime hints ·{" "}
          {[...new Set(repos.flatMap((r) => r.tools))].join(", ") || "Unknown"}.{" "}
          {repos.some((r) => r.category !== "Permissive")
            ? "Review license terms for combined use."
            : ""}{" "}
          Build compatibility is unverified.
        </p>
      </details>
      <div className="scroll" tabIndex={0} aria-label="Comparison table">
        <table>
          <thead>
            <tr>
              <th>Repository</th>
              {repos.map((r) => (
                <th key={r.repository}>
                  <Avatar r={r} />
                  <Link
                    href={
                      "/repository/" +
                      r.repository +
                      "?q=" +
                      encodeURIComponent(query)
                    }
                  >
                    {r.repository}
                  </Link>
                  <small>
                    <a href={r.github_url}>View on GitHub ↗</a>
                  </small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {repos[0].relevance !== null && (
              <tr>
                <th scope="row">Requirement Fit</th>
                {repos.map((r) => (
                  <td key={r.repository}>{score(r.relevance)}</td>
                ))}
              </tr>
            )}
            {rows.map(([name, get]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {repos.map((r) => (
                  <td
                    key={r.repository}
                    className={
                      typeof get(r) === "number" &&
                      Number(get(r)) ===
                        Math.max(...repos.map((v) => Number(get(v)))) &&
                      name !== "Open issues (incl. PRs)"
                        ? "high"
                        : ""
                    }
                  >
                    {get(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Method />
    </>
  );
}
export function Compare() {
  const { ready, compare: stored, setCompare, notice, history } = useLibrary();
  const p = useSearchParams();
  const raw = p.get("repos");
  const compare =
    raw === null
      ? stored
      : raw
          .split(",")
          .filter(validId)
          .filter(
            (s, i, a) =>
              a.findIndex((v) => v.toLowerCase() === s.toLowerCase()) === i,
          )
          .slice(0, 4);
  const query = (p.get("goal") ?? (raw === null ? history[0] : "") ?? "").slice(
    0,
    500,
  );
  const url = (ids: string[], q: string) =>
    "/compare?repos=" + ids.join(",") + "&goal=" + encodeURIComponent(q);
  const target = url(compare, query);
  const encoded = compare.join(",");
  useEffect(() => {
    if (!ready) return;
    if (stored.join(",") !== encoded)
      setCompare(encoded ? encoded.split(",") : []);
    if (location.pathname + location.search !== target)
      window.history.replaceState(null, "", target);
  }, [target, ready, encoded, setCompare, stored]);
  function change(key: "compare", id?: string) {
    const ids = !id
      ? []
      : compare.includes(id)
        ? compare.filter((v) => v !== id)
        : [...compare, id].slice(0, 4);
    window.history.replaceState(null, "", url(ids, query));
  }
  return (
    <>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          const id = String(new FormData(e.currentTarget).get("id")).trim();
          if (
            !validId(id) ||
            compare.some((x) => x.toLowerCase() === id.toLowerCase())
          )
            return notice("Enter a different owner/repository.");
          change("compare", id);
          e.currentTarget.reset();
        }}
      >
        <input
          name="id"
          aria-label="GitHub owner and repository"
          placeholder="owner/repository"
          required
        />
        <button disabled={compare.length >= 4}>Add project</button>
      </form>
      <div className="chips row">
        {compare.map((id) => (
          <button key={id} onClick={() => change("compare", id)}>
            {id} · Remove
          </button>
        ))}
        {!!compare.length && (
          <button onClick={() => change("compare")}>Clear Comparison</button>
        )}
      </div>
      {!ready ? (
        <Skeleton />
      ) : compare.length < 2 ? (
        <Empty />
      ) : (
        <>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              window.history.replaceState(
                null,
                "",
                url(
                  compare,
                  String(new FormData(e.currentTarget).get("q")).trim(),
                ),
              );
            }}
          >
            <input
              key={query}
              name="q"
              aria-label="Shared requirement"
              maxLength={500}
              placeholder="Describe your requirement"
              defaultValue={query}
            />
            <button className="primary">Evaluate</button>
          </form>
          <Matrix share ids={compare} query={query} />
        </>
      )}
    </>
  );
}

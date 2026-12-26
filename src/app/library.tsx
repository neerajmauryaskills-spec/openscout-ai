"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useLibrary } from "./shell";
import {
  Card,
  Method,
  Results,
  Skeleton,
  score,
  useResults,
  type Repo,
} from "./cards";
import { validId } from "./filters";
function Readme({ id }: { id: string }) {
  const { state, data } = useResults({ id, readme: true });
  return (
    state || (
      <>
        <p>Plain text preview · first 40,000 characters</p>
        <pre>{data?.text || "Empty README"}</pre>
      </>
    )
  );
}
export function Repository() {
  const params = useParams<{ owner: string; repo: string }>();
  const id = params.owner + "/" + params.repo;
  const query = useSearchParams().get("q") || "";
  const { state, data } = useResults({ id, query });
  const r = data?.results?.[0];
  const { ready, change, recent } = useLibrary();
  const [tab, set] = useState("Overview");
  useEffect(() => {
    if (ready && r && recent[0] !== r.repository)
      change("recent", r.repository);
  }, [ready, r, recent, change]);
  if (!r) return state;
  return (
    <>
      <h1>{r.repository}</h1>
      <Card r={r} detail query={query} />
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
        <Readme id={r.repository} />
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
        <Results
          omit={id}
          params={
            r.topics.length
              ? { topic: r.topics[0], sort: "Most Stars" }
              : { query: r.language || r.repository.split("/")[1] }
          }
        />
      )}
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
export function Saved() {
  const { ready, saved } = useLibrary();
  const [offset, set] = useState(0);
  const start = offset >= saved.length ? 0 : offset;
  return (
    <>
      <h1>Saved projects</h1>
      <p>Stored in this browser. Repository details refresh from GitHub.</p>
      {!ready ? (
        <Skeleton />
      ) : !saved.length ? (
        <Empty />
      ) : (
        <>
          <div className="grid">
            {saved.slice(start, start + 3).map((id) => (
              <SavedItem id={id} key={id} />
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
  ["OpenScout Score", (r) => score(r.openscout_score)],
  ["Relevance Score", (r) => score(r.relevance)],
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
function Matrix({ ids, query }: { ids: string[]; query: string }) {
  const a = useResults({ id: ids[0], query }),
    b = useResults({ id: ids[1], query }),
    c = useResults(ids[2] ? { id: ids[2], query } : null),
    d = useResults(ids[3] ? { id: ids[3], query } : null);
  const replies = [a, b, c, d].slice(0, ids.length);
  const repos = replies.flatMap((x) => x.data?.results || []);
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
  const best = (f: (r: Repo) => number) =>
    repos
      .filter((r) => f(r) === Math.max(...repos.map(f)))
      .map((r) => r.repository)
      .join(", ");
  return (
    <>
      <div className="grid">
        {[
          [
            "Strongest match · term coverage",
            repos[0].relevance === null
              ? "Not evaluated"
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
      <div className="scroll" tabIndex={0} aria-label="Comparison table">
        <table>
          <thead>
            <tr>
              <th>Repository</th>
              {repos.map((r) => (
                <th key={r.repository}>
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
  const { ready, compare, change, notice, history } = useLibrary();
  const [q, set] = useState<string | null>(null);
  const query = q ?? history[0] ?? "";
  return (
    <>
      <h1>Compare projects</h1>
      <p>
        Select 2–4 public repositories. Enter one requirement to calculate
        comparable scores.
      </p>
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
              set(String(new FormData(e.currentTarget).get("q")).trim());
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
          <Matrix ids={compare} query={query} />
        </>
      )}
    </>
  );
}

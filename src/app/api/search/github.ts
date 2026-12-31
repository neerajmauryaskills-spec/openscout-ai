import "server-only";
import { validId } from "../../filters";

export type GitHubRepository = {
  id: number;
  private: boolean;
  visibility: string;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  license: {
    spdx_id: string | null;
  } | null;
  topics?: string[];
  created_at: string;
  updated_at: string;
  pushed_at: string;
  archived: boolean;
  fork: boolean;
};

const STOP_WORDS = new Set([
  "built",
  "i",
  "want",
  "to",
  "build",
  "create",
  "find",
  "using",
  "use",
  "with",
  "and",
  "or",
  "the",
  "a",
  "an",
  "for",
  "me",
  "my",
  "project",
  "application",
  "app",
]);

export function getFallbackResponse(query: string): string | null {
  const q = query.trim().toLowerCase();

  const greetings = new Set([
    "hi",
    "hello",
    "hey",
    "hii",
    "hiii",
    "hello there",
    "good morning",
    "good afternoon",
    "good evening",
  ]);

  if (greetings.has(q)) {
    return "Hi! I'm OpenScout. Describe the project you want to build, including technologies or features, and I'll find relevant GitHub repositories for you.";
  }

  const helpMessages = new Set([
    "help",
    "what can you do",
    "how does this work",
    "how to use",
    "what do you do",
    "what is openscout",
    "how do you work",
  ]);

  if (helpMessages.has(q)) {
    return "OpenScout helps you discover relevant open-source GitHub repositories. Try something like: RAG chatbot using React, Python and PostgreSQL.";
  }

  return null;
}

export function extractTerms(query: string): string[] {
  return Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9+#.-]/g, " ")
        .split(/\s+/)
        .filter((term) => term.length >= 2 && !STOP_WORDS.has(term)),
    ),
  ).slice(0, 12);
}

export function createSearchQueries(terms: string[]): string[] {
  const queries = [
    terms.slice(0, 4).join(" "),
    terms.slice(0, 2).join(" "),
    terms.slice(-4).join(" "),
    terms
      .filter((term) =>
        [
          "rag",
          "chatbot",
          "agent",
          "react",
          "python",
          "fastapi",
          "dashboard",
          "authentication",
          "pdf",
        ].includes(term),
      )
      .join(" "),
  ];

  return Array.from(
    new Set(queries.filter((query) => query.trim().length >= 2)),
  ).slice(0, 4);
}

function daysSince(dateText: string): number {
  const date = new Date(dateText);

  if (Number.isNaN(date.getTime())) {
    return 9999;
  }

  return Math.max(0, (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
}

function scoreRepository(repo: GitHubRepository, terms: string[]) {
  const searchableText = [
    repo.name,
    repo.full_name,
    repo.description ?? "",
    repo.language ?? "",
    ...(repo.topics ?? []),
  ]
    .join(" ")
    .toLowerCase();

  const matchedTerms = terms.filter((term) => searchableText.includes(term));

  const unverifiedTerms = terms.filter((term) => !matchedTerms.includes(term));

  const relevance =
    terms.length > 0 ? (matchedTerms.length / terms.length) * 100 : 0;

  const daysFromPush = daysSince(repo.pushed_at);

  let activity = 10;

  if (daysFromPush <= 30) activity = 100;
  else if (daysFromPush <= 90) activity = 85;
  else if (daysFromPush <= 180) activity = 70;
  else if (daysFromPush <= 365) activity = 50;
  else if (daysFromPush <= 730) activity = 25;

  const community = Math.min(100, Math.log10(repo.stargazers_count + 1) * 25);

  const documentation =
    (repo.description ? 45 : 0) +
    ((repo.topics?.length ?? 0) > 0 ? 35 : 0) +
    20;

  const license =
    repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" ? 100 : 20;

  let repositoryState = 100;

  if (repo.archived) repositoryState -= 80;
  if (repo.fork) repositoryState -= 30;

  repositoryState = Math.max(0, repositoryState);

  const score =
    relevance * 0.4 +
    activity * 0.2 +
    documentation * 0.15 +
    community * 0.1 +
    license * 0.1 +
    repositoryState * 0.05;

  return {
    score: Math.round(score * 10) / 10,
    relevance: Math.round(relevance * 10) / 10,
    activity,
    community: Math.round(community * 10) / 10,
    documentation,
    matchedTerms,
    unverifiedTerms,
  };
}

export function result(repo: GitHubRepository, terms: string[], index: number) {
  const analysis = scoreRepository(repo, terms);
  const reasons: string[] = [];

  if (analysis.relevance >= 50) {
    reasons.push("Strong metadata alignment with the requested idea.");
  }

  if (analysis.activity >= 70) {
    reasons.push("GitHub metadata shows recent repository activity.");
  }

  if (repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION") {
    reasons.push(`GitHub reports license metadata: ${repo.license.spdx_id}.`);
  }

  if (reasons.length === 0) {
    reasons.push("Repository passed OpenScout metadata screening.");
  }

  return {
    repository: repo.full_name,
    github_url: "https://github.com/" + repo.full_name,
    description: repo.description,
    openscout_score: terms.length ? analysis.score : null,
    metadata_score: analysis.score,
    readme_evidence_score: 0,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    language: repo.language,
    license: repo.license?.spdx_id ?? "Unknown",
    evidence_found: analysis.matchedTerms,
    not_verified: analysis.unverifiedTerms,
    why_recommended: reasons,
    assessment_source: "Live OpenScout metadata analysis",
    ai_analysis: "temporarily_unavailable",
    topics: repo.topics ?? [],
    archived: repo.archived,
    updated: repo.updated_at,
    pushed: repo.pushed_at,
    issues: repo.open_issues_count,
    activity: analysis.activity,
    community: analysis.community,
    documentation: analysis.documentation,
    relevance: terms.length ? analysis.relevance : null,
    rank: index + 1,
  };
}
export type Repo = ReturnType<typeof result>;
export class Failure extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
const cache = new Map<string, { until: number; data: Promise<unknown> }>();
export async function github(path: string) {
  const hit = cache.get(path);
  if (hit && hit.until > Date.now()) return hit.data;
  // README responses lack visibility metadata. Require public access even
  // if repository visibility changed after the metadata was cached.
  const token = /^repos\/[^/]+\/[^/]+\/readme$/.test(path)
    ? undefined
    : process.env.GITHUB_TOKEN;
  const data = fetch("https://api.github.com/" + path, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    signal: AbortSignal.timeout(14000),
    cache: "no-store",
  }).then(async (res) => {
    if ([403, 429].includes(res.status))
      throw new Failure(
        "GitHub limited requests. Wait a few minutes and retry.",
        429,
      );
    if (res.status === 404)
      throw new Failure(
        "Public repository or README unavailable. Check the GitHub link.",
        404,
      );
    if (res.status === 422)
      throw new Failure(
        "GitHub rejected this search. Try fewer keywords or filters.",
        422,
      );
    if (!res.ok)
      throw new Failure("GitHub is unavailable. Retry shortly.", 502);
    return res.json() as Promise<unknown>;
  });
  if (cache.size >= 100) cache.delete(cache.keys().next().value!);
  cache.set(path, { until: Date.now() + 300000, data });
  try {
    return await data;
  } catch (e) {
    cache.delete(path);
    throw e;
  }
}
export function publicRepo(value: unknown): value is GitHubRepository {
  const r = value as GitHubRepository;
  return (
    r?.private === false &&
    r.visibility === "public" &&
    validId(r.full_name) &&
    typeof r.name === "string" &&
    [r.id, r.stargazers_count, r.forks_count, r.open_issues_count].every(
      Number.isSafeInteger,
    ) &&
    [r.description, r.language, r.license?.spdx_id].every(
      (x) => x == null || typeof x === "string",
    ) &&
    typeof r.archived === "boolean" &&
    typeof r.fork === "boolean" &&
    [r.updated_at, r.pushed_at].every(
      (d) => typeof d === "string" && Number.isFinite(Date.parse(d)),
    ) &&
    Array.isArray(r.topics) &&
    r.topics.every((t) => typeof t === "string")
  );
}
export async function getRepository(id: string) {
  if (!validId(id)) throw new Failure("Enter a valid owner/repository.");
  const repo = await github("repos/" + id);
  if (!publicRepo(repo))
    throw new Failure("Public repository unavailable.", 404);
  return repo;
}

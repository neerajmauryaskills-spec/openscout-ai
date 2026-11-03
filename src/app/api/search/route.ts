
import { NextRequest, NextResponse } from "next/server";

type GitHubRepository = {
  id: number;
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

type SearchResponse = {
  items?: GitHubRepository[];
};

type OpenScoutResult = {
  repository: string;
  github_url: string;
  description: string | null;
  openscout_score: number;
  metadata_score: number;
  readme_evidence_score: number;
  stars: number;
  forks: number;
  language: string | null;
  license: string;
  evidence_found: string[];
  not_verified: string[];
  why_recommended: string[];
  assessment_source: string;
  ai_analysis: string;
  rank: number;
};

const STOP_WORDS = new Set([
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


function getFallbackResponse(query: string): string | null {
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
    "good evening"
  ]);

  if (greetings.has(q)) {
    return "Hi! I'm OpenScout. Describe the project you want to build, including technologies or features, and I'll find relevant GitHub repositories for you.";
  }

  const helpMessages = new Set([
    "help",
    "what can you do",
    "how does this work",
    "how to use"
  ]);

  if (helpMessages.has(q)) {
    return "OpenScout helps you discover relevant open-source GitHub repositories. Try something like: RAG chatbot using React, Python and PostgreSQL.";
  }

  return null;
}

function extractTerms(query: string): string[] {
  return Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9+#.-]/g, " ")
        .split(/\s+/)
        .filter(
          (term) =>
            term.length >= 2 &&
            !STOP_WORDS.has(term)
        )
    )
  ).slice(0, 12);
}

function createSearchQueries(terms: string[]): string[] {
  const queries = [
    terms.slice(0, 4).join(" "),
    terms.slice(0, 2).join(" "),
    terms.slice(-4).join(" "),
    terms.filter((term) =>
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
      ].includes(term)
    ).join(" "),
  ];

  return Array.from(
    new Set(
      queries.filter(
        (query) => query.trim().length >= 2
      )
    )
  ).slice(0, 4);
}

function daysSince(dateText: string): number {
  const date = new Date(dateText);

  if (Number.isNaN(date.getTime())) {
    return 9999;
  }

  return Math.max(
    0,
    (Date.now() - date.getTime()) /
      (1000 * 60 * 60 * 24)
  );
}

function scoreRepository(
  repo: GitHubRepository,
  terms: string[]
) {
  const searchableText = [
    repo.name,
    repo.full_name,
    repo.description ?? "",
    repo.language ?? "",
    ...(repo.topics ?? []),
  ]
    .join(" ")
    .toLowerCase();

  const matchedTerms = terms.filter((term) =>
    searchableText.includes(term)
  );

  const unverifiedTerms = terms.filter(
    (term) => !matchedTerms.includes(term)
  );

  const relevance =
    terms.length > 0
      ? (matchedTerms.length / terms.length) * 100
      : 0;

  const daysFromPush = daysSince(repo.pushed_at);

  let activity = 10;

  if (daysFromPush <= 30) activity = 100;
  else if (daysFromPush <= 90) activity = 85;
  else if (daysFromPush <= 180) activity = 70;
  else if (daysFromPush <= 365) activity = 50;
  else if (daysFromPush <= 730) activity = 25;

  const community = Math.min(
    100,
    Math.log10(repo.stargazers_count + 1) * 25
  );

  const documentation =
    (repo.description ? 45 : 0) +
    ((repo.topics?.length ?? 0) > 0 ? 35 : 0) +
    20;

  const license =
    repo.license?.spdx_id &&
    repo.license.spdx_id !== "NOASSERTION"
      ? 100
      : 20;

  let repositoryState = 100;

  if (repo.archived) repositoryState -= 80;
  if (repo.fork) repositoryState -= 30;

  repositoryState = Math.max(
    0,
    repositoryState
  );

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
    matchedTerms,
    unverifiedTerms,
  };
}

async function searchGitHub(
  searchQuery: string,
  token: string
): Promise<GitHubRepository[]> {
  const url = new URL(
    "https://api.github.com/search/repositories"
  );

  url.searchParams.set(
    "q",
    `${searchQuery} fork:false archived:false`
  );

  url.searchParams.set("sort", "stars");
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", "20");

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    15000
  );

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        "GitHub search failed:",
        response.status,
        searchQuery
      );

      return [];
    }

    const data =
      (await response.json()) as SearchResponse;

    return data.items ?? [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(
  request: NextRequest
) {
  try {
    const token = process.env.GITHUB_TOKEN;

    if (!token) {
      return NextResponse.json(
        {
          error:
            "GitHub token is not available to the server.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();

    const query =
      typeof body.query === "string"
        ? body.query.trim()
        : "";

    if (query.length < 3 || query.length > 500) {
      return NextResponse.json(
        {
          error:
            "Enter a project description between 3 and 500 characters.",
        },
        { status: 400 }
      );
    }

    const terms = extractTerms(query);
    const searchQueries =
      createSearchQueries(terms);

    const searchResponses =
      await Promise.allSettled(
        searchQueries.map((searchQuery) =>
          searchGitHub(searchQuery, token)
        )
      );

    const uniqueRepositories =
      new Map<number, GitHubRepository>();

    for (const response of searchResponses) {
      if (response.status !== "fulfilled") {
        continue;
      }

      for (const repo of response.value) {
        uniqueRepositories.set(
          repo.id,
          repo
        );
      }
    }

    const scored = Array.from(
      uniqueRepositories.values()
    )
      .map((repo) => ({
        repo,
        analysis: scoreRepository(
          repo,
          terms
        ),
      }))
      .sort(
        (a, b) =>
          b.analysis.score -
          a.analysis.score
      )
      .slice(0, 10);

    const results: OpenScoutResult[] =
      scored.map(
        ({ repo, analysis }, index) => {
          const reasons: string[] = [];

          if (analysis.relevance >= 50) {
            reasons.push(
              "Strong metadata alignment with the requested idea."
            );
          }

          if (analysis.activity >= 70) {
            reasons.push(
              "GitHub metadata shows recent repository activity."
            );
          }

          if (
            repo.license?.spdx_id &&
            repo.license.spdx_id !==
              "NOASSERTION"
          ) {
            reasons.push(
              `GitHub reports license metadata: ${repo.license.spdx_id}.`
            );
          }

          if (reasons.length === 0) {
            reasons.push(
              "Repository passed OpenScout metadata screening."
            );
          }

          return {
            repository: repo.full_name,
            github_url: repo.html_url,
            description: repo.description,
            openscout_score:
              analysis.score,
            metadata_score:
              analysis.score,
            readme_evidence_score: 0,
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            language: repo.language,
            license:
              repo.license?.spdx_id ??
              "Unknown",
            evidence_found:
              analysis.matchedTerms,
            not_verified:
              analysis.unverifiedTerms,
            why_recommended: reasons,
            assessment_source:
              "Live OpenScout metadata analysis",
            ai_analysis:
              "temporarily_unavailable",
            rank: index + 1,
          };
        }
      );

    return NextResponse.json({
      query,
      generated_queries: searchQueries,
      candidate_count:
        uniqueRepositories.size,
      result_count: results.length,
      results,
      note:
        "Live results currently use GitHub metadata. README and AI analysis will be added after initial filtering.",
    });
  } catch (error) {
    console.error(
      "OpenScout search error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "OpenScout could not complete this search.",
      },
      { status: 500 }
    );
  }
}

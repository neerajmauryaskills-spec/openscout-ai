import { keywords } from "../../keywords";
import curated from "../../../../data/curated.json";
import {
  aliases,
  goals,
  rising,
  filters,
  languages,
  periods,
} from "../../filters";

import { NextRequest, NextResponse } from "next/server";

import {
  type GitHubRepository,
  Failure,
  github,
  getRepository,
  publicRepo,
  result,
  extractTerms,
  getFallbackResponse,
  createSearchQueries,
} from "./github";
function licenseGroup(id: string) {
  if (["Unknown", "NOASSERTION"].includes(id)) return "Unknown";
  if (/^(A?GPL|LGPL)-/.test(id)) return "GPL";
  if (/^BSD-/.test(id)) return "BSD";
  return ["MIT", "Apache-2.0"].includes(id) ? id : "Other";
}
export async function POST(request: NextRequest) {
  try {
    const b = await request.json().catch(() => null);
    if (!b || typeof b !== "object" || Array.isArray(b))
      throw new Failure("Invalid request.");
    if (b.query !== undefined && typeof b.query !== "string")
      throw new Failure("Use a text query.");
    const query = typeof b.query === "string" ? b.query.trim() : "";
    if (query.length > 500) throw new Failure("Use at most 500 characters.");
    const terms = extractTerms(
      /[\u0900-\u097F]/.test(query) ? keywords(query) : query,
    );
    if (b.id !== undefined) {
      const repo = await getRepository(b.id);
      if (b.releases) {
        const releases = (await github(
          "repos/" + repo.full_name + "/releases?per_page=12",
        )) as {
          tag_name: string;
          published_at: string;
          html_url: string;
          draft: boolean;
        }[];
        return NextResponse.json({
          releases: releases
            .filter(
              (r) =>
                !r.draft &&
                r.published_at &&
                r.html_url?.startsWith("https://github.com/"),
            )
            .map((r) => ({
              tag: r.tag_name,
              date: r.published_at.slice(0, 10),
              url: r.html_url,
            })),
        });
      }
      if (b.readme) {
        const path = "repos/" + b.id;
        const file = (await github(path + "/readme")) as {
          content?: string;
          encoding?: string;
        };
        if (typeof file?.content !== "string" || file.encoding !== "base64")
          throw new Failure("Preview unavailable. Read on GitHub.", 502);
        return NextResponse.json({
          path: (file as { path?: string }).path,
          branch: repo.default_branch,
          text: Buffer.from(file.content, "base64")
            .toString("utf8")
            .slice(0, 40000),
        });
      }
      return NextResponse.json({ results: [result(repo, terms, 0)] });
    }
    const message = getFallbackResponse(query.replace(/[?!]+$/, ""));
    if (message)
      return NextResponse.json({ type: "message", message, results: [] });
    for (const [key, choices] of Object.entries({
      ...filters,
      period: periods,
      goal: goals,
    })) {
      if (b[key] !== undefined && b[key] !== "" && !choices.includes(b[key]))
        throw new Failure("Invalid " + key + ". Reset filters.");
    }
    const { period, language, license, topic, status, stars, sort } = b;
    const gems = period === rising;
    const days = gems ? 90 : period ? [1, 7, 30][periods.indexOf(period)] : 0;
    const pushed = Math.min(
      Number(b.updated) || Infinity,
      status === "Recently Updated" ? 7 : Infinity,
    );
    // Keep relative search URLs stable for the five-minute cache window.
    const windowEnd = Math.floor(Date.now() / 300000) * 300000;
    const since = (days: number) =>
      new Date(windowEnd - 86400000 * days).toISOString().split(".")[0] + "Z";
    const qualifiers = [
      "is:public",
      "fork:false",
      "archived:" + (status === "Archived"),
      days &&
        (gems
          ? "created:" + since(90) + ".." + since(30)
          : "created:>=" + since(days)),
      isFinite(pushed) &&
        "pushed:>=" + since(b.hidden === "1" ? Math.min(pushed, 90) : pushed),

      b.hidden === "1" ? "stars:10..500" : stars && "stars:>=" + stars,
      b.hidden === "1" && !isFinite(pushed) && "pushed:>=" + since(90),
      languages.includes(language) && "language:" + language,
      ["MIT", "Apache-2.0"].includes(license) &&
        "license:" + license.toLowerCase(),
    ]
      .filter(Boolean)
      .join(" ");
    if (
      !terms.length &&
      b.hidden !== "1" &&
      !days &&
      !topic &&
      !language &&
      !stars &&
      !license &&
      !b.goal &&
      !b.updated &&
      !status
    )
      throw new Failure("Describe a project or choose a filter.");
    const base = terms.length ? createSearchQueries(terms) : [""];
    const variants = topic
      ? [topic, ...(Object.hasOwn(aliases, topic) ? aliases[topic] : [])]
      : [];
    const searches = topic
      ? variants.map((t) => base[0] + " topic:" + t)
      : base;
    const selection = curated.filter(
      (c) =>
        c.category === topic &&
        b.hidden !== "1" &&
        !period &&
        !query &&
        !stars &&
        !language &&
        !license &&
        !status &&
        !b.updated,
    );
    const picks = Promise.allSettled(
      selection.map((c) => getRepository(c.repo)),
    );
    const order = days
      ? "stars"
      : sort === "Most Forks"
        ? "forks"
        : sort === "Recently Updated"
          ? "updated"
          : sort === "Best Match"
            ? ""
            : "stars";
    const responses = await Promise.allSettled(
      searches.map(async (q) => {
        const params = new URLSearchParams({
          q: (q + " " + qualifiers).trim(),
          per_page: "30",
          ...(order ? { sort: order, order: "desc" } : {}),
        });
        const data = (await github("search/repositories?" + params)) as {
          items?: unknown[];
          incomplete_results?: boolean;
        };
        if (!Array.isArray(data?.items) || !data.items.every(publicRepo))
          throw new Failure("Unexpected GitHub response. Try again.", 502);
        return { items: data.items, incomplete: data.incomplete_results };
      }),
    );
    const unique = new Map<number, GitHubRepository>();
    let partial = false;
    for (const response of responses) {
      if (response.status === "rejected") {
        partial = true;
        continue;
      }
      if (response.value.incomplete) partial = true;
      for (const r of response.value.items) unique.set(r.id, r);
    }
    for (const p of await picks)
      if (p.status === "fulfilled" && !p.value.archived && !p.value.fork)
        unique.set(p.value.id, p.value);
    if (!unique.size && responses.every((x) => x.status === "rejected"))
      throw responses[0].reason;
    const results = [...unique.values()]
      .map((r, i) => ({
        ...result(r, terms, i),
        curated: curated.some(
          (c) => c.repo.toLowerCase() === r.full_name.toLowerCase(),
        ),
      }))
      .filter((r) =>
        b.goal === goals[1]
          ? r.documentation >= 50 && !r.archived
          : b.goal === goals[2]
            ? r.maintenance === "Active" && r.documentation >= 50
            : b.goal === goals[3]
              ? r.category === "Permissive"
              : b.goal === goals[4]
                ? r.hints.includes("Self-hostable")
                : true,
      )
      .filter(
        (r) =>
          (language !== "Other" || !languages.includes(r.language ?? "")) &&
          (!license || licenseGroup(r.license) === license),
      );
    results.sort((a, b) =>
      days || sort === "Most Stars"
        ? b.stars - a.stars
        : sort === "Most Forks"
          ? b.forks - a.forks
          : sort === "Recently Updated"
            ? Date.parse(b.pushed) - Date.parse(a.pushed)
            : sort === "Best Match"
              ? 0
              : (b.openscout_score ?? b.health) -
                (a.openscout_score ?? a.health),
    );
    if (selection.length && (!sort || sort === "Best Match"))
      results.sort((a, b) => Number(b.curated) - Number(a.curated));
    const page = results
      .slice(0, b.sort || days || topic ? 30 : 10)
      .map((r, i) => ({ ...r, rank: i + 1 }));
    return NextResponse.json({
      query,
      generated_queries: searches,
      candidate_count: unique.size,
      result_count: page.length,
      results: page,
      partial,
      note: "OpenScout evaluates public GitHub metadata.",
    });
  } catch (e) {
    const failure =
      e instanceof Failure
        ? e
        : new Failure(
            e instanceof Error && e.name === "TimeoutError"
              ? "GitHub timed out. Retry shortly."
              : "Could not reach GitHub. Check the connection and retry.",
            502,
          );
    return NextResponse.json(
      { error: failure.message },
      { status: failure.status },
    );
  }
}

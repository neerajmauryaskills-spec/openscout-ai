import curated from "../../../data/curated.json";
import { categories } from "../categories";
import { guides, guidePath } from "../guides";
import { brand, origin, pages } from "../site";

function link(path: keyof typeof pages, label: string) {
  return `- [${label}](${origin}${path}): ${pages[path][1]}`;
}

export function GET() {
  const index = [
    `# ${brand}`,
    "",
    "> OpenScout AI is a free web tool for discovering public GitHub repositories and comparing up to four projects against the same requirements.",
    "",
    "Repo Health summarizes activity, documentation signals, license, stars and archive status. Requirement Fit measures keyword coverage in GitHub metadata. A keyword match alone cannot confirm that a project implements a feature. Check the original repository for current code and license terms.",
    "",
    "## Finding and comparing repositories",
    "",
    link("/", "OpenScout AI"),
    link("/search", "Search GitHub repositories"),
    link("/compare", "Compare repositories"),
    link("/methodology", "Scoring formula and worked example"),
    link("/trending", "Trending projects"),
    link("/features", "Features"),
    link("/store", "App Store"),
    link("/reel-maker", "Reel Maker, music mixing and song creation tools"),
    link("/free-apis", "Free cloud API tiers and public APIs without keys"),
    link("/battle", "Daily Repo Battle"),
    link("/build", "Build My Project"),
    link("/savings-calculator", "Savings Calculator"),
    link("/student-projects", "Student Project Hub"),
    link("/compatibility", "Can I Run This?"),
    "",
    "## Alternatives, comparisons and rankings",
    "",
    link("/alternatives", "Open-source alternatives"),
    link("/best", "Best projects by task"),
    ...guides.map(
      (g) => `- [${g.title}](${origin}${guidePath(g)}): ${g.description}`,
    ),
    "",
    "## Category guides",
    "",
    ...categories.map(
      ({ name, slug, guide }) =>
        `- [${name}](${origin}/category/${slug}): ${guide}`,
    ),
    "",
    "## Curated repositories",
    "",
    ...curated.map(
      (c) =>
        "- [" +
        c.repo +
        "](" +
        origin +
        "/repository/" +
        c.repo +
        "): " +
        c.description,
    ),
    "",
    "## Optional",
    "",
    link("/about", "About OpenScout AI"),
    link("/safety", "Official domain, download verification and private security contact"),
    link("/privacy", "Privacy"),
    "",
  ];
  return new Response(index.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

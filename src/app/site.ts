import type { Metadata } from "next";

export const origin = "https://www.openscoutai.online";
export const brand = "OpenScout AI";
export const pages = {
  "/best": [
    "Best GitHub Projects for Developers by Task",
    "Find open-source projects for learning Python and working with coding agents. Read the selection criteria, try a task and compare current GitHub activity.",
  ],
  "/alternatives": [
    "Open-Source Alternatives to Developer Tools",
    "Explore open-source alternatives to Cursor and Postman. Compare coding workflows and API clients, check project activity and plan a small migration trial.",
  ],
  "/": [
    "Find and Compare Open-Source GitHub Projects",
    "Find GitHub repositories for your next project. Filter by stack and license, inspect README files and compare activity and relevance across up to four choices.",
  ],
  "/search": [
    "Search GitHub Projects by Stack and License",
    "Search public GitHub repositories by topic, language, license and last push. Review matched terms, filter by stars and share your search with teammates.",
  ],
  "/trending": [
    "Trending GitHub Projects by Topic and Stars",
    "Browse recently created GitHub repositories by topic and total stars. Explore new open-source projects from the past day, week or month on OpenScout AI.",
  ],
  "/compare": [
    "Compare GitHub Repositories Side by Side",
    "Compare two to four GitHub repositories against one requirement. Review licenses, last pushes, stars, forks and matching terms before choosing a project.",
  ],
  "/saved": [
    "Your Saved GitHub Projects and Shortlist",
    "Revisit GitHub repositories saved in this browser. Review their latest metadata, remove bookmarks or compare a shortlist against your project requirements.",
  ],
  "/about": [
    "About Our GitHub Repository Discovery Tool",
    "Meet the developer behind OpenScout AI, learn how public GitHub data powers project discovery and find ways to share feedback or report a problem.",
  ],
  "/features": [
    "GitHub Search, Ranking and Comparison Tools",
    "Explore OpenScout AI tools for searching GitHub, reading repository evidence, following new projects and comparing a shortlist against your requirements.",
  ],
  "/methodology": [
    "How the GitHub Repository Score Is Calculated",
    "Learn how OpenScout AI calculates Repo Health from GitHub metadata and measures Requirement Fit using coverage of search terms, with a worked example.",
  ],
  "/privacy": [
    "Privacy for GitHub Search and Saved Projects",
    "Learn how OpenScout AI handles search terms, public GitHub requests, local bookmarks and website analytics, and how to clear saved data from your browser.",
  ],
} as const;

export function pageMetadata(
  path: string,
  topic: string,
  description: string,
): Metadata {
  const title = topic + " | " + brand;
  const url = new URL(path, origin).href;
  const image = {
    url: origin + "/social.png",
    width: 1200,
    height: 630,
    alt: "OpenScout AI — Discover and compare GitHub repositories",
  };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: brand,
      title,
      description,
      url,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function metadataFor(path: keyof typeof pages) {
  const [title, description] = pages[path];
  return {
    ...pageMetadata(path, title, description),
    ...(path === "/saved" ? { robots: { index: false, follow: true } } : {}),
  };
}

import type { Metadata } from "next";

export const origin = "https://www.openscoutai.online";
export const brand = "OpenScout AI";
export const pages = {
  "/safety": [
    "Verify OpenScout Downloads and Report Issues",
    "Check the official OpenScout AI domain, review the Reel Kit source and SHA-256 checksum, and learn how to report suspicious links or security concerns.",
  ],
  "/free-apis": [
    "Free APIs for Developers and Cloud API Keys",
    "Explore free cloud and AI API tiers, get your own key from official providers and try public endpoints without a key. Check usage limits before you build.",
  ],
  "/reel-maker": [
    "Free Reel Maker and GitHub Video Editors",
    "Explore free GitHub tools for video editing and song creation. Preview your own music, mix it with voice and export a vertical reel locally with FFmpeg.",
  ],
  "/store": [
    "Open-Source App Store for Everyday Software",
    "Look up alternatives to Notion, Figma, Postman and more. Compare common tasks, review license information and save GitHub repositories for later.",
  ],
  "/battle": [
    "Daily GitHub Repo Battle for Developers",
    "Pick a GitHub project for a different scenario each day. Read the trade-offs, compare both repositories and build a streak saved in your browser.",
  ],
  "/build": [
    "Project Architect for Open-Source Stacks",
    "Plan a software project around your skills, memory and budget. Get a starter architecture, GitHub repositories and a practical roadmap to download.",
  ],
  "/savings-calculator": [
    "Open-Source Software Savings Calculator",
    "Estimate monthly and first-year savings from switching software. Include hosting, migration and support costs, then explore open-source alternatives.",
  ],
  "/student-projects": [
    "Student Projects with GitHub Examples",
    "Explore student projects by skill level, from a weekend Python exercise to a final-year app. Get GitHub references, milestones and interview questions.",
  ],
  "/compatibility": [
    "Laptop Compatibility for GitHub Projects",
    "Check a public GitHub README against your laptop’s RAM, storage, graphics and operating system. See documented limits, setup steps and missing details.",
  ],
  "/best": [
    "Best GitHub Projects for Developers by Task",
    "Find open-source projects for learning Python and working with coding agents. Read the selection criteria, try a task and compare current GitHub activity.",
  ],
  "/alternatives": [
    "Open-Source Alternatives to Developer Tools",
    "Explore open-source alternatives to Cursor and Postman. Compare coding workflows and API clients, check project activity and plan a small migration trial.",
  ],
  "/": [
    "Find Free Open-Source Software Alternatives",
    "Find free alternatives to paid software on GitHub. Compare project activity, licenses and features, explore developer tools and save your shortlist.",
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

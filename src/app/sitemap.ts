import curated from "../../data/curated.json";
import type { MetadataRoute } from "next";
import { categories } from "./categories";
import { guides, guidePath } from "./guides";
import { origin, pages } from "./site";

// Date of the last editorial update, independent of deployments and API refreshes.
const revised = "2026-12-27";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...Object.keys(pages).filter((p) => p !== "/saved"),
    ...categories.map((c) => "/category/" + c.slug),
  ];
  const toolkit = new Set(["/alternatives/photoshop", "/best/ai-tools-for-students", "/", "/privacy", "/alternatives", "/best", "/best/free-ai-tools", "/best/ai-tools-for-8gb-ram", "/alternatives/notion", "/alternatives/figma", "/store", "/battle", "/build", "/savings-calculator", "/student-projects", "/compatibility"]);
  const updated = [
    "/",
    "/compare",
    "/methodology",
    "/privacy",
    "/search",
    "/trending",
    ...categories.map((c) => "/category/" + c.slug),
    "/alternatives",
    "/best",
    ...guides.map(guidePath),
  ];
  return [
    ...curated.map((c) => ({
      url: origin + "/repository/" + c.repo,
      lastModified: c.date,
    })),
    ...[...paths, ...guides.map(guidePath)].map((path) => ({
      url: new URL(path, origin).href,
      lastModified: ["/", "/about", "/safety", "/reel-maker"].includes(path)
        ? "2027-01-03"
        : path === "/free-apis" || toolkit.has(path) ? "2027-01-02" : updated.includes(path) ? "2026-12-31" : revised,
    })),
  ];
}

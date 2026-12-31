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
  const updated = ["/", "/compare", "/alternatives", "/best", ...guides.map(guidePath)];
  return [...paths, ...guides.map(guidePath)].map((path) => ({
    url: new URL(path, origin).href,
    lastModified: updated.includes(path) ? "2026-12-31" : revised,
  }));
}

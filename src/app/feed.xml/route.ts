import curated from "../../../data/curated.json";
import { origin } from "../site";
function xml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
export function GET() {
  const items = [...curated]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((c) => {
      const url = xml(origin + "/repository/" + c.repo);
      return `<item><title>${xml(c.repo)}</title><link>${url}</link><guid>${url}</guid><description>${xml(c.description)}</description><category>${xml(c.category)}</category><pubDate>${new Date(c.date).toUTCString()}</pubDate></item>`;
    });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>OpenScout AI Weekly Picks</title><link>${origin}</link><description>Curated open-source projects</description>${items.join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}

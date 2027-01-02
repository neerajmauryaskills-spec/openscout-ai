// Run with node --test tests/seo.test.mjs against next start. No browser JS.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const local = "http://127.0.0.1:" + (process.env.PORT || 3000);
const origin = "https://www.openscoutai.online";
const live = process.env.OPENSCOUT_LIVE === "1";
async function get(path) {
  const response = await fetch(local + path);
  assert.equal(response.status, 200, path);
  return response.text();
}

test("crawl production HTML, metadata, headings and internal links", async (t) => {
  const robots = await get("/robots.txt");
  for (const rule of [
    "User-Agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Sitemap: " + origin + "/sitemap.xml",
  ])
    assert.ok(robots.toLowerCase().includes(rule.toLowerCase()), rule);
  const rss = await get("/feed.xml");
  assert.match(rss, /<rss version="2.0">/);
  assert.match(await get("/opensearch.xml"), /q=\{searchTerms\}/);
  const manifest = JSON.parse(await get("/manifest.webmanifest"));
  assert.equal(manifest.display, "standalone");
  for (const icon of manifest.icons) await get(icon.src);
  const xml = await get("/sitemap.xml");
  const paths = [...xml.matchAll(/<url>(.*?)<\/url>/gs)].map(([, entry]) => {
    assert.match(entry, /<lastmod>\d{4}-\d{2}-\d{2}.*?<\/lastmod>/);
    const url = new URL(entry.match(/<loc>(.*?)<\/loc>/)[1]);
    assert.equal(url.origin, origin);
    return url.pathname;
  });
  assert.equal(paths.length, new Set(paths).size);
  for (const path of [
    "/",
    "/search",
    "/compare",
    "/best",
    "/alternatives",
    "/trending",
    "/build",
    "/student-projects",
    "/store",
    "/reel-maker",
    "/free-apis",
    "/battle",
    "/savings-calculator",
    "/compatibility",
    "/alternatives/photoshop",
    "/best/ai-tools-for-students",
    "/alternatives/notion",
    "/alternatives/figma",
    "/best/free-ai-tools",
    "/best/ai-tools-for-8gb-ram",
    "/features",
    "/about",
    "/methodology",
    "/privacy",
    "/safety",
  ])
    assert.ok(paths.includes(path), path);
  assert.ok(paths.some((p) => p.startsWith("/category/")));
  for (const section of ["alternatives", "compare", "best"]) {
    assert.ok(
      paths.filter((p) => p.startsWith("/" + section + "/")).length >= 2,
    );
  }
  assert.ok(!paths.includes("/saved"));
  const response = await fetch(local + "/llms.txt", {
    headers: { "User-Agent": "OAI-SearchBot" },
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^text\/plain/);
  const index = await response.text();
  assert.match(index, /^# OpenScout AI\n\n> /);
  const destinations = [...index.matchAll(/^- \[.+?\]\(([^)]+)\): .+$/gm)].map(
    (match) => match[1],
  );
  assert.deepEqual(destinations.sort(), paths.map((p) => origin + p).sort());
  const links = new Set(),
    titles = new Set(),
    descriptions = new Set(),
    assets = new Set(),
    external = new Set();
  const routes = [
    ...paths.filter((p) => live || !p.startsWith("/repository/")),
    "/saved",
  ];
  if (live)
    routes.push(
      "/repository/vercel/next.js",
      "/repository/microsoft/TypeScript",
      "/repository/huggingface/transformers",
    );
  for (const path of routes) {
    const html = await get(path);
    if (path === "/free-apis") {
      for (const label of ["No key", "Free tier with key", "Cloudflare Workers AI", "Open-Meteo"]) assert.ok(html.includes(label));
    }
    if (path === "/reel-maker") {
      assert.ok(html.includes('id="music"') && html.includes('type="file"'));
      const archives = [...html.matchAll(/href="(https:\/\/github\.com\/[^"]+\/archive\/refs\/heads\/[^"]+\.zip)"/g)];
      assert.equal(new Set(archives.map(match => match[1])).size, 6);
      assert.ok(html.includes('href="/openscout-reel-kit.zip"'));
      const zip = await fetch(local + "/openscout-reel-kit.zip");
      const payload = Buffer.from(await zip.arrayBuffer());
      const checksum = createHash("sha256").update(payload).digest("hex").toUpperCase();
      assert.ok((await get("/safety")).includes(checksum), "Published ZIP checksum");
      assert.equal(payload.readUInt32LE(0), 0x04034b50);
      for (const name of ["reel.py", "README.txt"]) assert.ok(payload.includes(name));
    }
    if (path.startsWith("/category/"))
      assert.ok(html.includes('"CollectionPage"'));
    if (path.startsWith("/repository/")) {
      assert.ok(html.includes('"SoftwareSourceCode"'), path);
      if (paths.includes(path)) assert.ok(rss.includes(origin + path));
    }
    if (path === "/") {
      assert.ok(html.includes("No account, payment or API key required"));
      const headers = (await fetch(local)).headers;
      assert.equal(headers.get("x-content-type-options"), "nosniff");
      assert.match(headers.get("content-security-policy"), /frame-ancestors 'none'/);
      assert.match(await get("/.well-known/security.txt"), /Contact: mailto:/);
      assert.ok(html.includes("Share card for") && html.includes("Find free alternatives"));
      const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
      const labels = [
        "How Scoring Works",
        "RSS Feed",
        "GitHub",
        "Suggest a Repo",
        "Privacy",
        "Give Feedback",
        "LinkedIn",
        "© 2026 OpenScout AI.",
      ];
      let index = -1;
      for (const label of labels) {
        const next = footer.indexOf(label, index + 1);
        assert.ok(next > index, label);
        index = next;
      }
    }
    if (/^\/(alternatives|compare|best)\//.test(path)) {
      assert.ok(html.includes("Compare current GitHub data"), path);
      assert.ok(
        (html.match(/href="https:\/\/github.com\//g) || []).length >= 3,
        path,
      );
    }
    const tags = [...html.matchAll(/<(?:link|meta|img|a)\s[^>]*>/g)].map(
      ([tag]) =>
        Object.fromEntries([
          ["tag", tag.split(" ")[0]],
          ...[...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [
            key,
            value.replaceAll("&amp;", "&"),
          ]),
        ]),
    );
    const meta = (key) =>
      tags.find((a) => (a.property || a.name) === key)?.content;
    const rel = (key) => tags.filter((a) => a.rel === key).map((a) => a.href);
    const title = [...html.matchAll(/<title>(.*?)<\/title>/g)].map((m) =>
      m[1].replaceAll("&amp;", "&"),
    );
    assert.equal(title.length, 1, path);
    assert.match(title[0], /OpenScout AI/);
    const description = meta("description");
    for (const [value, set, min, max] of [
      [title[0], titles, 50, 60],
      [description, descriptions, 140, 160],
    ]) {
      assert.ok(
        value?.length >= min && value.length <= max,
        path + " " + value?.length + " " + value,
      );
      assert.ok(!set.has(value), value);
      set.add(value);
    }
    assert.deepEqual(
      rel("canonical").map((u) => new URL(u).href),
      [origin + path],
    );
    assert.equal(new URL(meta("og:url")).href, origin + path);
    assert.equal(meta("og:type"), "website");
    assert.equal(meta("og:site_name"), "OpenScout AI");
    assert.equal(meta("twitter:card"), "summary_large_image");
    for (const prefix of ["og:", "twitter:"]) {
      assert.equal(meta(prefix + "title"), title[0]);
      assert.equal(meta(prefix + "description"), description);
      assert.equal(
        meta(prefix + "image"),
        origin +
          (path.startsWith("/repository/")
            ? path + "/opengraph-image"
            : "/social.png"),
      );
    }
    assert.equal(
      !!meta("robots")?.includes("noindex"),
      path === "/saved",
      path,
    );
    for (const key of ["icon", "apple-touch-icon"]) {
      assert.ok(rel(key).length, path + " " + key);
      for (const url of rel(key)) assets.add(new URL(url, origin).pathname);
    }
    const headings = [...html.matchAll(/<h([1-6])\b/g)].map((m) =>
      Number(m[1]),
    );
    assert.equal(headings.filter((n) => n === 1).length, 1, path);
    headings.forEach((n, i) =>
      assert.ok(n <= (headings[i - 1] || 0) + 1, path + " " + headings),
    );
    for (const tag of tags) {
      if (tag.tag === "<img") assert.ok(tag.alt, path);
      if (tag.tag !== "<a" || !tag.href) continue;
      const url = new URL(tag.href, origin + path);
      if (url.origin === origin) links.add(url.pathname + url.search);
      else if (url.protocol === "https:") external.add(url.href);
    }
    if (path === "/") {
      const graph = JSON.parse(
        html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
      )["@graph"];
      for (const type of ["WebSite", "Organization", "SoftwareApplication"])
        assert.equal(
          graph.find((n) => n["@type"] === type)?.name,
          "OpenScout AI",
        );
      assert.equal(
        graph.find((n) => n["@type"] === "SoftwareApplication").offers.price,
        "0",
      );
    }
  }
  for (const p of paths) assert.ok(links.has(p), "Unlinked " + p);
  for (const p of links)
    if (!paths.includes(p) && !routes.includes(p)) await get(p);
  assets.add("/social.png");
  for (const p of assets) await get(p);
  t.diagnostic(
    routes.length +
      " pages, " +
      links.size +
      " internal destinations, " +
      assets.size +
      " assets. External links: " +
      [...external].join(", "),
  );
});

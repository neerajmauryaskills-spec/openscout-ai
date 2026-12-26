export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: "https://openscout-ai.vercel.app/sitemap.xml",
  };
}

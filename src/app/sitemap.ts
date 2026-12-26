export default function sitemap() {
  return ["", "/search", "/trending"].map((path) => ({
    url: "https://openscout-ai.vercel.app" + path,
  }));
}

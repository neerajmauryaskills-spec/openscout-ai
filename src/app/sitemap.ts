import { origin } from "./site";

export default function sitemap() {
  return ["", "/search", "/trending"].map((path) => ({
    url: new URL(path, origin).href,
  }));
}

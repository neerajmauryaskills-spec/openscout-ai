export const origin = "https://www.openscoutai.online";

export function pageMetadata(path: string, title: string, description: string) {
  const url = new URL(path, origin).href;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "OpenScout AI", title, description, url },
  };
}

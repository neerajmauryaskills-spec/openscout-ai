import { createHash } from "node:crypto";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { Repository } from "@/app/library";
import {
  extractTerms,
  Failure,
  getRepository,
  result,
} from "@/app/api/search/github";
import { StructuredData } from "@/app/structured-data";
import { origin, pageMetadata } from "@/app/site";
import { validId } from "@/app/filters";

// Resolve the actual repository before emitting its heading and metadata.
export const instant = false;
type Props = PageProps<"/repository/[owner]/[repo]">;

const lookup = cache(async (owner: string, repo: string) => {
  const id = owner + "/" + repo;
  if (!validId(id)) notFound();
  try {
    return await getRepository(id);
  } catch (error) {
    if (error instanceof Failure && error.status === 404) notFound();
    // Temporary GitHub errors can be retried from the repository view.
    return null;
  }
});

export async function generateMetadata({ params }: Props) {
  const { owner, repo } = await params;
  const data = await lookup(owner, repo);
  const id = data?.full_name ?? owner + "/" + repo;
  // Preserve distinct titles even when long owner names share a prefix.
  const label =
    id.length <= 35
      ? id
      : id.slice(0, 13) +
        "…" +
        id.slice(-13) +
        "-" +
        createHash("sha256").update(id).digest("hex").slice(0, 7);
  const suffix =
    label.length <= 12
      ? " GitHub Repository Analysis Guide"
      : label.length <= 20
        ? " GitHub Repository Review"
        : label.length <= 30
          ? " GitHub Project"
          : " on GitHub";
  const topic = label + suffix;
  const description =
    "Explore " +
    label +
    (label.length <= 20
      ? " on GitHub. Review activity, license, language, stars and forks, preview the README file and compare alternatives with OpenScout AI."
      : " on GitHub. Check recent activity, license, stars and forks, then compare projects side by side with OpenScout AI.");
  const meta = pageMetadata("/repository/" + id, topic, description);
  const images = [origin + "/repository/" + id + "/opengraph-image"];
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images },
    twitter: { ...meta.twitter, images },
    ...(!data ? { robots: { index: false } } : {}),
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { owner, repo } = await params;
  const data = await lookup(owner, repo);
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  if (data && data.full_name !== owner + "/" + repo) {
    permanentRedirect(
      "/repository/" +
        data.full_name +
        (query ? "?q=" + encodeURIComponent(query) : ""),
    );
  }
  const initial =
    data && query.length <= 500 ? result(data, extractTerms(query), 0) : null;
  return (
    <>
      <h1>{data?.full_name ?? owner + "/" + repo} on GitHub</h1>
      {data && (
        <StructuredData
          value={{
            "@context": "https://schema.org",
            "@type": "SoftwareSourceCode",
            name: data.full_name,
            codeRepository: "https://github.com/" + data.full_name,
            programmingLanguage: data.language ?? undefined,
            description: data.description ?? undefined,
            url: origin + "/repository/" + data.full_name,
          }}
        />
      )}
      <Repository initial={initial} />
    </>
  );
}

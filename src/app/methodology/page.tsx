import Link from "next/link";
import { metadataFor } from "../site";
export const metadata = metadataFor("/methodology");
export default function Methodology() {
  return (
    <article className="guide">
      <h1>How OpenScout ranks GitHub repositories</h1>
      <p>
        Repo Health summarizes public GitHub metadata on a 100-point scale.
        Requirement Fit measures the percentage of distinct search terms found
        in the repository name, owner/name, description, language or topics.
        Five matches out of eight give 62.5% fit. Without a requirement we show
        health alone.
      </p>
      <h2>How projects enter the shortlist</h2>
      <p>
        OpenScout extracts up to 12 distinct terms, removes common words and
        sends up to four keyword combinations to GitHub. Each search retrieves
        up to 30 candidates. We combine results by repository ID. Best Match
        preserves GitHub order within each query. OpenScout Score sorts by fit
        when you supply terms and by health otherwise.
      </p>
      <h2>How health adds up</h2>
      <ul>
        <li>
          Activity earns up to 35 points. Pushes within 30, 90, 180, 365 or 730
          days earn 100%, 85%, 70%, 50% or 25% of those points respectively.
          Older pushes earn 10%.
        </li>
        <li>
          Documentation earns 7.5 points for a description and 7.5 for topics.
          These are clues only. Inspect the README for setup instructions.
        </li>
        <li>
          An identified license earns 15 points. Check the actual terms before
          reuse.
        </li>
        <li>
          Traction earns five times the base-10 logarithm of stars plus one,
          capped at 20 points.
        </li>
        <li>
          Unarchived repositories earn 15 points. Activity and traction are
          rounded individually.
        </li>
      </ul>
      <p>
        Active means a push within 90 days, slowing within a year, and stale
        beyond a year. Archived takes priority. Runtime badges suggest tools
        based on language or topics. Hosting and API hints reflect author
        claims.
      </p>
      <h2>What the numbers cannot tell you</h2>
      <p>
        GitHub responses may be cached for five minutes.{" "}
        <Link href="/trending">Trending</Link> sorts recently created projects
        by lifetime stars. It does not measure star growth. No score establishes
        security, maintenance quality or production readiness.
      </p>
      <p>
        <Link href="/compare">Compare projects</Link> or{" "}
        <a href="https://github.com/neerajmauryaskills-spec/openscout-ai/tree/main/src/app/api/search">
          inspect the scoring code
        </a>
        .
      </p>
    </article>
  );
}

import Link from "next/link";
import { metadataFor } from "../site";
export const metadata = metadataFor("/methodology");
export default function Methodology() {
  return (
    <article className="guide">
      <h1>How OpenScout ranks GitHub repositories</h1>
      <p>
        The OpenScout Score measures how a public repository matches a query. It
        combines six signals on a 100-point scale and rounds the total to one
        decimal place. Without search terms, the score is shown as “Not
        evaluated”.
      </p>
      <h2>How projects enter the shortlist</h2>
      <p>
        OpenScout extracts up to 12 distinct terms, removes common words and
        sends up to four keyword combinations to GitHub. Each search retrieves
        up to 30 candidates. We combine results by repository ID. Best Match
        preserves GitHub order within each query. Select OpenScout Score to rank
        the loaded candidates by the formula below.
      </p>
      <h2>What contributes to the score?</h2>
      <ol>
        <li>
          <strong>Relevance · 40%</strong> — The fraction of terms found as
          case-insensitive substrings in the name, owner/name, description,
          language or topics. Missing terms are unverified.
        </li>
        <li>
          <strong>Activity · 20%</strong> — A last push within 30, 90, 180, 365
          or 730 days earns 100, 85, 70, 50 or 25 points respectively. Older
          pushes earn 10.
        </li>
        <li>
          <strong>Documentation signals · 15%</strong> — Start at 20, add 45 for
          a description and 35 for topics. The score excludes README text and
          code.
        </li>
        <li>
          <strong>Community · 10%</strong> — Multiply log₁₀(stars + 1) by 25 and
          cap the result at 100.
        </li>
        <li>
          <strong>License · 10%</strong> — An identified SPDX license earns 100
          points. A missing or unasserted identifier earns 20. Check the license
          file yourself.
        </li>
        <li>
          <strong>Repository status · 5%</strong> — Start at 100, subtract 80
          for an archive and 30 for a fork, with a floor of zero.
        </li>
      </ol>
      <div className="panel">
        <h2>A worked example</h2>
        <p>
          With three of four terms matched, relevance contributes 30 points. A
          push this week adds 20. A description and topics add 15, 99 stars add
          5, an identified license adds 10 and an unarchived non-fork adds 5.
          The total is <strong>85/100</strong>.
        </p>
      </div>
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

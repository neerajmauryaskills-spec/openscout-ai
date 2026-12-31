import Link from "next/link";
import { metadataFor } from "../site";
export const metadata = metadataFor("/features");
export default function Features() {
  return (
    <article className="guide">
      <h1>GitHub discovery and comparison tools</h1>
      <p>
        OpenScout AI is free to use. Follow one idea from a broad search to a
        shortlist of projects you can test locally.
      </p>
      <h2>Find a starting point</h2>
      <p>
        Try <Link href="/search?q=React+dashboard">React dashboard</Link>.
        Filter by language and license, then sort by recent pushes. If you want
        a new project,{" "}
        <Link href="/trending">browse trending repositories</Link> by creation
        window instead.
      </p>
      <h2>Check the evidence</h2>
      <p>
        Open View Details on a result to inspect the last push, matched terms
        and README preview. If you need authentication, for example, look for a
        working login example. A matching topic alone cannot tell you which
        providers are supported.
      </p>
      <h2>Compare and save</h2>
      <p>
        Choose Compare on up to four cards and{" "}
        <Link href="/compare">review them side by side</Link>. Use the same
        requirement for every project. Bookmark the strongest candidates in{" "}
        <Link href="/saved">Saved</Link> to revisit them from this browser.
      </p>
      <h2>Explore by topic</h2>
      <p>
        Browse <Link href="/category/web-development">web development</Link>,{" "}
        <Link href="/category/automation">automation</Link> or{" "}
        <Link href="/category/machine-learning">machine learning</Link>. Read
        the <Link href="/methodology">ranking methodology</Link> before using
        scores to make a decision.
      </p>
    </article>
  );
}

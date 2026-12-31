import { Suspense } from "react";
import { Compare } from "@/app/library";
import { Skeleton } from "@/app/cards";
import { metadataFor } from "../site";
import { GuideList } from "../guide-view";
export const metadata = metadataFor("/compare");
export default function Page() {
  return (
    <>
      <h1>Compare GitHub repositories</h1>
      <p className="intro">
        Add two to four public repositories and evaluate them against the same
        requirement. Compare licenses, recent pushes, term coverage, stars and
        forks side by side.
      </p>
      <Suspense fallback={<Skeleton />}>
        <Compare />
      </Suspense>
      <section className="guide">
        <GuideList section="compare" />
        <h2>How to read a comparison</h2>
        <p>
          Enter pallets/flask and django/django, then evaluate “Python web
          framework”. Change the requirement to “async API” and check which
          terms still match. A missing term means the metadata did not confirm
          it. Check the README before ruling a project out.
        </p>
      </section>
    </>
  );
}

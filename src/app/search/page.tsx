import { Suspense } from "react";
import { SearchBox, SearchPage } from "../discovery";
import { Skeleton } from "../cards";
import { metadataFor } from "../site";
export const metadata = metadataFor("/search");
export default function Page() {
  return (
    <>
      <h1>Search GitHub repositories</h1>
      <p className="intro">
        Describe what you want to build or filter by topic, language and
        license. Try a stack like “React dashboard” and check which terms match
        each project.
      </p>
      <Suspense
        fallback={
          <>
            <SearchBox />
            <Skeleton />
          </>
        }
      >
        <SearchPage />
      </Suspense>
    </>
  );
}

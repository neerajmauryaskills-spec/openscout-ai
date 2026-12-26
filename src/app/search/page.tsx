import { Suspense } from "react";
import { SearchPage } from "../discovery";
import { Skeleton } from "../cards";
import { pageMetadata } from "../site";
export const metadata = pageMetadata(
  "/search",
  "Search GitHub repositories",
  "Find open-source projects by language, topic, stars, license and recent activity. Review matching terms and README previews.",
);
export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <SearchPage />
    </Suspense>
  );
}

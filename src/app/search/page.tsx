import { Suspense } from "react";
import { SearchPage } from "../discovery";
import { Skeleton } from "../cards";
export const metadata = { title: "Explore projects" };
export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <SearchPage />
    </Suspense>
  );
}

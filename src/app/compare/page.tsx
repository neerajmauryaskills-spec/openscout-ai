import { Suspense } from "react";
import { Compare } from "@/app/library";
import { Skeleton } from "@/app/cards";
export const metadata = { title: "Compare", robots: { index: false } };
export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Compare />
    </Suspense>
  );
}

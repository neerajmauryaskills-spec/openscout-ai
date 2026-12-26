import { Suspense } from "react";
import { Repository } from "@/app/library";
import { Skeleton } from "@/app/cards";
export const metadata = { title: "Repository", robots: { index: false } };
export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Repository />
    </Suspense>
  );
}

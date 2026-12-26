import { Suspense } from "react";
import { Saved } from "@/app/library";
import { Skeleton } from "@/app/cards";
export const metadata = { title: "Saved", robots: { index: false } };
export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Saved />
    </Suspense>
  );
}

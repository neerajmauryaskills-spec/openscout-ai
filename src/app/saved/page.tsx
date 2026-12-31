import { Suspense } from "react";
import { Saved } from "@/app/library";
import { Skeleton } from "@/app/cards";
import { metadataFor } from "../site";
export const metadata = metadataFor("/saved");
export default function Page() {
  return (
    <>
      <h1>Saved GitHub repositories</h1>
      <Suspense fallback={<Skeleton />}>
        <Saved />
      </Suspense>
    </>
  );
}

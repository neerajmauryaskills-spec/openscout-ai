"use client";
import { useState } from "react";
import { Goals } from "./discovery";
import { Results } from "./cards";
export function Shelf({ topic }: { topic: string }) {
  const [goal, pick] = useState("");
  return (
    <>
      <Goals goal={goal} pick={pick} />
      <Results params={{ topic, goal, sort: "Most Stars" }} limit={9} />
    </>
  );
}

import { ToolPage } from "../toolkit";
import { metadataFor } from "../site";
import { Planner } from "./planner";
export const metadata = metadataFor("/build");
export default function Page() {
  return <ToolPage path="/build">
    <p>Describe your idea in English or Hindi. Choose your experience, memory and budget to adapt a curated starter plan. Your idea stays here until you open a search.</p>
    <Planner/>
  </ToolPage>;
}

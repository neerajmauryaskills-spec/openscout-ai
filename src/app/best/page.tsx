import { GuideList } from "../guide-view";
import { metadataFor } from "../site";

export const metadata = metadataFor("/best");

export default function Page() {
  return (
    <div className="guide">
      <h1>Best GitHub projects by task</h1>
      <p>Choose a starting point for learning Python or trying a coding agent. Each guide explains the order of the picks and includes a small exercise to check the fit yourself.</p>
      <GuideList section="best" />
    </div>
  );
}

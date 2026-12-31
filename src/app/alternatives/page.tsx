import { GuideList } from "../guide-view";
import { metadataFor } from "../site";

export const metadata = metadataFor("/alternatives");

export default function Page() {
  return (
    <div className="guide">
      <h1>Open-source software alternatives</h1>
      <p>Decide which parts of your current workflow to keep. These guides cover editor choices, API clients and small trials you can run before migrating.</p>
      <GuideList section="alternatives" />
    </div>
  );
}

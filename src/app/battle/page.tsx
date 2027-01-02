import { Battle } from "../discovery-tools";
import { ToolPage } from "../toolkit";
import { metadataFor } from "../site";
export const metadata = metadataFor("/battle");
export default function Page() {
  return <ToolPage path="/battle">
    <p>Choose a project for today’s scenario, then see the trade-offs. Each daily pick earns 20 streak XP in this browser. Miss a day and your streak starts over.</p>
    <Battle/>
  </ToolPage>;
}

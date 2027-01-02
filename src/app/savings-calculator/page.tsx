import { ToolPage } from "../toolkit";
import { metadataFor } from "../site";
import { Savings } from "./savings";
export const metadata = metadataFor("/savings-calculator");
export default function Page() {
  return <ToolPage path="/savings-calculator">
    <p>What would switching software actually save? Enter monthly bills for your whole team. Include support, hosting and maintenance in the replacement cost.</p>
    <Savings/>
  </ToolPage>;
}

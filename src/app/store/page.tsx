import Link from "next/link";
import { Directory } from "../discovery-tools";
import { ToolPage } from "../toolkit";
import { metadataFor } from "../site";
export const metadata = metadataFor("/store");
export default function Page() {
  return <ToolPage path="/store">
    <Link className="accent" href="/savings-calculator">Estimate switching costs →</Link>
    <Directory/>
  </ToolPage>;
}

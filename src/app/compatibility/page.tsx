import { ToolPage } from "../toolkit";
import { metadataFor } from "../site";
import { Checker } from "./checker";
export const metadata = metadataFor("/compatibility");
export default function Page() {
  return <ToolPage path="/compatibility">
    <p>Check your laptop against a public GitHub project. We look for stated requirements in its README preview. Missing requirements stay unknown. No device scan or software installation is performed.</p>
    <Checker/>
  </ToolPage>;
}

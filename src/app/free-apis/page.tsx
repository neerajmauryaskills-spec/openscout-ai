import { metadataFor } from "../site";
import { ToolPage } from "../toolkit";
import { Providers } from "./providers";

export const metadata = metadataFor("/free-apis");

export default function Page() {
  return <ToolPage path="/free-apis">
    <p>Try a public endpoint or get your own free-tier key directly from a provider. Check regional access, quotas and pricing before enabling billing.</p>
    <Providers/>
    <p>Keep secret keys in server environment variables. Never paste them into OpenScout, public repos or browser code. Revoke a key if it leaks.</p>
  </ToolPage>;
}

import { Trending } from "../discovery";
import { metadataFor } from "../site";
export const metadata = metadataFor("/trending");
export default function Page() {
  return (
    <>
      <h1>Trending GitHub repositories</h1>
      <Trending />
    </>
  );
}

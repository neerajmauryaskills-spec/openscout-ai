import { Trending } from "../discovery";
import { pageMetadata } from "../site";
export const metadata = pageMetadata(
  "/trending",
  "Trending GitHub repositories",
  "Explore recently created GitHub repositories ranked by total stars. Filter by topic and creation window over the last day, week or month.",
);
export default function Page() {
  return (
    <>
      <h1>Trending repositories</h1>
      <Trending />
    </>
  );
}

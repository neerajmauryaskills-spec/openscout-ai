import { Trending } from "../discovery";
export const metadata = { title: "Trending repositories" };
export default function Page() {
  return (
    <>
      <h1>Trending repositories</h1>
      <Trending />
    </>
  );
}

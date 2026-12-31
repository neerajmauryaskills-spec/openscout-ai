import { ImageResponse } from "next/og";
import { getRepository, result } from "@/app/api/search/github";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function Image({
  params,
}: {
  params: Promise<{ owner: string; repo: string }>;
}) {
  const { owner, repo } = await params;
  const r = await getRepository(owner + "/" + repo)
    .then((data) => result(data, [], 0))
    .catch(() => null);
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 78,
        color: "white",
        background: "linear-gradient(125deg,#241539,#080b14,#0a3342)",
        fontSize: 40,
      }}
    >
      <div style={{ display: "flex", color: "#b399ff" }}>OpenScout AI</div>
      <div style={{ display: "flex", fontSize: 60 }}>
        {(r?.repository || owner + "/" + repo).slice(0, 54)}
      </div>
      <div style={{ display: "flex", color: "#61ddfa", fontSize: 34 }}>
        {r
          ? "Health " +
            r.health +
            "/100     ·     " +
            r.stars.toLocaleString("en-US") +
            " stars     ·     " +
            r.license
          : "Discover open-source projects"}
      </div>
    </div>,
    size,
  );
}

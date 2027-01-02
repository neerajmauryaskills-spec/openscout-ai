import { ToolPage } from "../toolkit";
import { metadataFor } from "../site";
import { ReelTools } from "./reel-tools";
import "./reels.css";

export const metadata = metadataFor("/reel-maker");

export default function Page() {
  return (
    <ToolPage path="/reel-maker">
      <p>
        Turn a recording into a vertical clip, cut pauses or generate subtitles.
        Choose a desktop app or a script. Your footage stays off OpenScout.
      </p>
      <ReelTools />
    </ToolPage>
  );
}

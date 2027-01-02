import Link from "next/link";
import { metadataFor } from "../site";
export const metadata = metadataFor("/about");
export default function About() {
  return (
    <article className="guide">
      <h1>About OpenScout AI</h1>
      <p>
        Neeraj Maurya built OpenScout AI to help developers choose which
        open-source projects to try first. Search for a feature, inspect a
        repository and compare alternatives against one requirement.
      </p>
      <h2>Which OpenScout is this?</h2>
      <p>
        This is the independent GitHub discovery tool at <Link href="/">www.openscoutai.online</Link>.
        The agent coordination project at openscout.app and the Reddit marketing
        tool called OpenScout are separate products. Their reviews and accounts
        do not apply here.
      </p>
      <p>
        Search and compare projects for free without an account, payment or API key.
        <Link href="/safety"> Check downloads and report concerns</Link> or
        read <Link href="/privacy">how your data is handled</Link>.
      </p>
      <h2>Where the evidence comes from</h2>
      <p>
        Repository names, activity, licenses and popularity come from public
        GitHub data. The current ranking uses keyword matching and a{" "}
        <Link href="/methodology">published scoring formula</Link>. It does not
        run project code or verify features with a language model.
      </p>
      <h2>Review the project</h2>
      <p>
        Read the{" "}
        <a href="https://github.com/neerajmauryaskills-spec/openscout-ai">
          source on GitHub
        </a>{" "}
        or browse the{" "}
        <a href="https://github.com/neerajmauryaskills-spec/openscout-ai/commits/main/">
          change history
        </a>
        . OpenScout AI is an independent project. GitHub does not assign the
        OpenScout Score.
      </p>
      <h2>Contact the builder</h2>
      <p>
        Use the Feedback button for a public issue or{" "}
        <a href="mailto:neerajmaurya20052005@gmail.com">
          email Neeraj privately
        </a>
        . Include an example of the result you expected and what you saw. Remove
        sensitive details before sharing.
      </p>
    </article>
  );
}

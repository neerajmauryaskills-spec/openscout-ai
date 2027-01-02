import Link from "next/link";
import { metadataFor } from "../site";

export const metadata = metadataFor("/safety");

export default function Safety() {
  return (
    <article className="guide">
      <h1>Safety and download verification</h1>
      <p>
        <Link href="/">www.openscoutai.online</Link> is the official website of
        OpenScout AI, a free GitHub discovery project maintained by{" "}
        <Link href="/about">Neeraj Maurya</Link>. Check the website link on
        the <a href="https://github.com/neerajmauryaskills-spec/openscout-ai">public source repository</a>.
      </p>
      <h2>What you can use without signing in</h2>
      <p>
        Search and compare public projects without entering a password, payment
        details or API key. Bookmarks stay in your browser. Keep private code
        and credentials out of searches, voice prompts and feedback.
        See <Link href="/privacy">what data leaves your device</Link>.
      </p>
      <p>
        The <Link href="/free-apis">API directory</Link> links to external
        providers. Check their domains, quotas and billing terms before signing up.
        GitHub stars and our <Link href="/methodology">project scores</Link> measure
        project signals. They do not certify third-party software as safe.
      </p>
      <h2 id="download">Check the OpenScout Reel Kit ZIP</h2>
      <p>
        The starter ZIP on <Link href="/reel-maker">Reel Maker</Link> contains
        only <a href="/reel-kit/reel.py">reel.py</a> and{" "}
        <a href="/reel-kit/README.txt">README.txt</a>. Review the{" "}
        <a href="https://github.com/neerajmauryaskills-spec/openscout-ai/tree/main/public/reel-kit">source on GitHub</a>
        {" "}before running it. The script uses local Python and FFmpeg to process
        footage. It needs no account or API key.
      </p>
      <div className="panel">
        <strong>Expected SHA-256 for openscout-reel-kit.zip</strong>
        <p><code>7444F246D77A8240AFF3EF634C9AB92AE2954487ADB197E48E92A85B49F24731</code></p>
        <p>In your download folder, run the command for your system.</p>
        <p>Windows PowerShell<br/><code>Get-FileHash .\openscout-reel-kit.zip -Algorithm SHA256</code></p>
        <p>macOS<br/><code>shasum -a 256 openscout-reel-kit.zip</code></p>
        <p>Linux<br/><code>sha256sum openscout-reel-kit.zip</code></p>
      </div>
      <p>
        Compare all 64 characters, ignoring letter case. If they differ, do
        not run the file. A match checks that you have the published file.
        It does not cover ZIPs or installers from other projects.
      </p>
      <h2 id="report">Report a security concern privately</h2>
      <p>
        <a href="mailto:neerajmaurya20052005@gmail.com?subject=OpenScout%20security%20report">Email the maintainer</a>
        {" "}with the affected page, approximate time and a brief description.
        Remove personal data and secrets. Keep vulnerability details out of
        public GitHub issues. The contact is also in{" "}
        <a href="/.well-known/security.txt">security.txt</a>.
      </p>
    </article>
  );
}

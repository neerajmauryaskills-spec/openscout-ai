import Link from "next/link";
import { metadataFor } from "../site";
export const metadata = metadataFor("/privacy");
export default function Privacy() {
  return (
    <article className="guide">
      <h1>OpenScout AI privacy and search data</h1>
      <p>
        Last updated 27 December 2026. You can search without an account. Keep
        passwords, API keys, private code and confidential requirements out of
        the search box.
      </p>
      <h2>Search and repository requests</h2>
      <p>
        Search terms and filters appear in URLs, browser history and links you
        share. Our server sends derived keywords and filters to GitHub to find
        public repositories. Opening a project can also request metadata, an
        avatar and a README from GitHub.
      </p>
      <p>
        The app does not sell searches, send them to a language model for
        training or write a permanent search log. A server instance can reuse
        GitHub responses for five minutes. Hosting and API providers may process
        IP addresses, request paths and other technical logs.
      </p>
      <h2>Data kept in this browser</h2>
      <p>
        Local storage holds your theme, search history, recent repository IDs,
        saved projects and comparison choices. Use Clear in the history sections
        on the <Link href="/">homepage</Link>, remove individual bookmarks under{" "}
        <Link href="/saved">Saved</Link>, or clear site data in your browser to
        remove all these preferences. This does not clear browser history.
      </p>
      <h2>Analytics and feedback</h2>
      <p>
        We use Vercel Web Analytics for page views. Our integration removes
        query strings and fragments from page URLs and groups repository detail
        paths together. GitHub issues are public. For private feedback or
        questions about your data,{" "}
        <a href="mailto:neerajmaurya20052005@gmail.com">email Neeraj Maurya</a>.
      </p>
    </article>
  );
}

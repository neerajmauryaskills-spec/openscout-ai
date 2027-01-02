import Link from "next/link";
import { metadataFor } from "../site";
export const metadata = metadataFor("/privacy");
export default function Privacy() {
  return (
    <article className="guide">
      <h1>OpenScout AI privacy and search data</h1>
      <p>
        Last updated 2 January 2027. You can search without an account. Keep
        passwords, API keys, private code and confidential requirements out of
        the search box.
      </p>
      <h2>Search and repository requests</h2>
      <p>
        Search terms and filters appear in URLs, browser history and links you
        share. Our server sends derived keywords and filters to GitHub to find
        public repositories. Comparison links include repository IDs and the
        goal. If you enable voice input, your browser may send audio to its
        speech service. README images can contact external hosts. Opening a
        project can also request metadata, an avatar and a README from GitHub.
      </p>
      <p>
        The app does not sell searches, send them to a language model for
        training or write a permanent search log. A server instance can reuse
        GitHub responses for five minutes. Hosting and API providers may process
        IP addresses, request paths and other technical logs.
      </p>
      <h2>Voice search</h2>
      <p>
        When you choose Hindi or English, your browser may use its speech
        provider. Auto mode downloads Whisper Base and its runtime from Hugging
        Face and jsDelivr. Audio in Auto stays on your device. Recognized text
        is used like a typed query and may appear in a URL or history.
      </p>
      <h2>Data kept in this browser</h2>
      <p>
        Local storage holds your theme, search history, recent repository IDs,
        saved projects, folders, personal notes, daily battle picks and streaks,
        stack and comparison choices. Savings inputs and device specifications
        stay in your tab. Sharing a savings summary copies the totals. The project
        planner matches ideas locally until you follow a search link.
        Use Clear in the history sections on the <Link href="/">homepage</Link>,
        remove individual bookmarks under <Link href="/saved">Saved</Link>, or
        clear site data in your browser to remove all these preferences. This
        does not clear browser history.
      </p>
      <h2>Analytics and feedback</h2>
      <p>
        We use Vercel Web Analytics for page views. Our integration removes
        query strings and fragments from page URLs and groups repository detail
        paths together. We count search submissions, GitHub link clicks, repository saves,
        card downloads, repository link copies and image shares in short-lived hosting logs.
        A UTC date in local storage lets us count visits on later days in the same browser.
        These events contain no user ID, search, repository name or voice data.
        Do Not Track and Global Privacy Control disable these event requests.
        GitHub issues are public. For private feedback or
        questions about your data,{" "}
        <a href="mailto:neerajmaurya20052005@gmail.com">email Neeraj Maurya</a>.
      </p>
    </article>
  );
}

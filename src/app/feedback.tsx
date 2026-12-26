"use client";
import { useRef } from "react";
import { Bug, Mail, MessageSquare, X } from "lucide-react";

const issues =
  "https://github.com/neerajmauryaskills-spec/openscout-ai/issues/new?template=";

export function Feedback() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="feedback"
        aria-label="Give feedback"
        title="Give feedback"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <MessageSquare />
        <span>Feedback</span>
      </button>
      <dialog ref={dialog} aria-labelledby="feedback-title">
        <div className="between">
          <h2 id="feedback-title">Help improve OpenScout</h2>
          <form method="dialog">
            <button className="bare" aria-label="Close feedback">
              <X />
            </button>
          </form>
        </div>
        <p>
          Did you find a project worth trying? Tell Neeraj what worked or where
          you got stuck.
        </p>
        <a className="btn" href={issues + "feedback.yml"}>
          <MessageSquare />
          Share feedback on GitHub
        </a>
        <a className="btn" href={issues + "bug.yml"}>
          <Bug />
          Report a bug on GitHub
        </a>
        <p>
          GitHub issues are public. Leave out personal details, tokens and
          confidential project information.
        </p>
        <a
          className="btn"
          href="mailto:neerajmaurya20052005@gmail.com?subject=OpenScout%20feedback"
        >
          <Mail />
          Email Neeraj privately
        </a>
      </dialog>
    </>
  );
}

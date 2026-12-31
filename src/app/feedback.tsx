"use client";

import { Bug, Mail, MessageSquare, X } from "lucide-react";

const issues =
  "https://github.com/neerajmauryaskills-spec/openscout-ai/issues/new?template=";

export const suggest =
  issues + "suggest.yml&title=" + encodeURIComponent("Suggest a repository · ");
export function Feedback({ footer = false }: { footer?: boolean }) {
  const button = (
    <button
      className={footer ? "foot-btn" : "feedback"}
      aria-label="Give feedback"
      title="Give feedback"
      aria-haspopup="dialog"
      onClick={() =>
        document
          .querySelector<HTMLDialogElement>("#feedback-dialog")
          ?.showModal()
      }
    >
      {footer ? (
        "Give Feedback"
      ) : (
        <>
          <MessageSquare aria-hidden="true" />
          <span>Feedback</span>
        </>
      )}
    </button>
  );
  if (footer) return button;
  return (
    <>
      {button}
      <dialog id="feedback-dialog" aria-labelledby="feedback-title">
        <div className="between">
          <strong id="feedback-title">Help improve OpenScout</strong>
          <form method="dialog">
            <button className="bare" aria-label="Close feedback">
              <X aria-hidden="true" />
            </button>
          </form>
        </div>
        <p>
          Did you find a project worth trying? Tell Neeraj what worked or where
          you got stuck.
        </p>
        <a className="btn" href={issues + "feedback.yml"}>
          <MessageSquare aria-hidden="true" />
          Share feedback on GitHub
        </a>
        <a className="btn" href={suggest}>
          + Suggest Repo
        </a>
        <a className="btn" href={issues + "bug.yml"}>
          <Bug aria-hidden="true" />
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
          <Mail aria-hidden="true" />
          Email Neeraj privately
        </a>
      </dialog>
    </>
  );
}

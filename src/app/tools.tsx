"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import type { Repo } from "./cards";
import { Copy, promptFor } from "./share";
export function ProjectTools({ r, query }: { r: Repo; query: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, edit] = useState(false);
  const [text, write] = useState("");
  function open(prompt: boolean) {
    edit(prompt);
    write(
      promptFor(
        [r.repository],
        query ||
          "a small " +
            (r.language || "open-source") +
            " example using " +
            r.repository,
      ),
    );
    dialog.current?.showModal();
  }
  return (
    <div className="repo-tools">
      <button className="accent" onClick={() => open(true)}>
        ✦ Prompt
      </button>
      <button onClick={() => open(false)}>Preview</button>
      <Link
        prefetch={false}
        className="accent"
        href={"/repository/" + r.repository + "#alternatives"}
      >
        Similar repos
      </Link>
      <dialog
        className="scout-dialog"
        ref={dialog}
        aria-label="Project preview and prompt"
      >
        <div className="between">
          <strong>{r.repository}</strong>
          <button
            onClick={() => dialog.current?.close()}
            aria-label="Close project preview"
          >
            ×
          </button>
        </div>
        {editing ? (
          <>
            <p>Customize this starter brief for ChatGPT, Codex or Cursor.</p>
            <textarea
              rows={9}
              aria-label="Starter prompt"
              value={text}
              onChange={(e) => write(e.target.value)}
            />
            <Copy label="Copy prompt" text={() => text} />
          </>
        ) : (
          <>
            <p>{r.description || "No project description available."}</p>
            <p>
              {r.language || "Language unknown"} · {r.license} · {r.maintenance}{" "}
              · Health {r.health}/100
            </p>
            <p>
              {r.hints.join(" · ") ||
                "Hosting and API requirements are unconfirmed."}
            </p>
            <div className="row">
              <button onClick={() => open(true)}>✦ Create prompt</button>
              <Link href={"/repository/" + r.repository + "#requirements"}>
                Can I run this?
              </Link>
              <a href={r.github_url}>GitHub ↗</a>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}

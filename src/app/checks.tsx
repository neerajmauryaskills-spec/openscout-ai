"use client";
import { useEffect, useState } from "react";
import { useResults, type Repo } from "./cards";

function Releases({ r }: { r: Repo }) {
  const { data, state } = useResults({ id: r.repository, releases: true });
  return (
    state || (
      <>
        <div className="timeline">
          <div>
            Created <strong>{r.created.slice(0, 10)}</strong>
          </div>
          <div>
            Last push <strong>{r.pushed.slice(0, 10)}</strong>
          </div>
        </div>
        {data?.releases?.length ? (
          <ol>
            {data.releases.map((v) => (
              <li key={v.url}>
                <a href={v.url} className="accent">
                  {v.tag}
                </a>{" "}
                · {v.date}
              </li>
            ))}
          </ol>
        ) : (
          <p>No public GitHub releases found.</p>
        )}
      </>
    )
  );
}

function evidence(text: string, pattern: RegExp) {
  return text
    .split(/\r?\n/)
    .map((l) =>
      l
        .replace(/<[^>]*>/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/https?:\/\/\S+/g, "")
        .replace(/[*_#\x60]/g, "")
        .trim(),
    )
    .find((l) => l.length < 280 && pattern.test(l));
}

export function Reality({ r, expanded = false }: { r: Repo; expanded?: boolean }) {
  const { data, state } = useResults({ id: r.repository, readme: true });
  useEffect(() => {
    if (location.hash === "#requirements") {
      const detail =
        document.querySelector<HTMLDetailsElement>("#requirements");
      if (detail) {
        detail.open = true;
        detail.scrollIntoView({ block: "start" });
      }
    }
  }, []);
  const [os, pick] = useState("Windows"),
    [ram, set] = useState("8"),
    [gpu, choose] = useState("Unknown"),
    [disk, space] = useState(""),
    [history, show] = useState(false);
  const text = data?.text || "";
  const memory = evidence(text, /\b(?:RAM|system memory)\b/i);
  const minimum = memory?.match(
    /(?:at least|minimum(?: of)?|requires?)\s*:?\s*(\d+(?:\.\d+)?)\s*GB\s*(?:of\s*)?(?:system\s+memory|RAM)\b/i,
  );
  const drive = evidence(
    text,
    /\b(?:disk space|free space|storage required)\b/i,
  );
  const diskMin = drive?.match(
    /(?:at least|minimum(?: of)?|requires?)\s*:?\s*(\d+(?:\.\d+)?)\s*GB\s*(?:of\s*)?(?:free |available )?(?:disk space|storage)\b/i,
  );
  const accelerator = evidence(text, /\b(CUDA|GPU|VRAM)\b/i);
  const system = evidence(text, new RegExp("\\b" + os + "\\b", "i"));
  const key = evidence(text, /\b(?:API[ _-]?key|access token)\b/i);
  const hosting = evidence(text, /docker compose|self[- ]host|run locally/i);
  const problems = [
    minimum && Number(ram) < Number(minimum[1])
      ? "RAM below stated minimum"
      : null,
    disk && Number(disk) < 0 ? "Enter a non-negative disk size" : diskMin && disk && Number(disk) < Number(diskMin[1])
      ? "Insufficient disk space"
      : null,
    accelerator &&
    (gpu === "CPU only" || gpu === "Integrated") &&
    /\b(?:requires? (?:an? )?(?:NVIDIA )?GPU|GPU required)\b/i.test(accelerator)
      ? "GPU requirement needs review"
      : null,
  ].filter(Boolean);
  const examples = text
    .split(/\r?\n/)
    .map((x) => x.trim().replace(/^\$ /, ""))
    .filter(
      (s) =>
        /^(?:npm (?:install|ci)|pip3? install|python -m pip install|go install|cargo install|docker compose up|pnpm install)(?: [\w@./:-]+)*$/.test(
          s,
        ) && s.length < 120,
    )
    .slice(0, 2);
  return (
    <>
      <details className="audit" id="requirements" open={expanded || undefined}>
        <summary>Can I run this? · Requirements &amp; setup</summary>
        <p>
          Check your device against explicit requirements in the README preview.
          Device details stay in this tab.
        </p>
        <div className="row">
          <label>
            OS
            <select value={os} onChange={(e) => pick(e.target.value)}>
              {["Windows", "macOS", "Linux"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            RAM (GB)
            <select value={ram} onChange={(e) => set(e.target.value)}>
              {[2, 4, 8, 12, 16, 24, 32, 64, 128].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Graphics
            <select value={gpu} onChange={(e) => choose(e.target.value)}>
              {["Unknown", "CPU only", "Integrated", "Dedicated GPU"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
          <label>
            Free disk (GB)
            <input
              type="number"
              min="0"
              placeholder="Optional"
              value={disk}
              onChange={(e) => space(e.target.value)}
            />
          </label>
        </div>
        {state}
        <p role="status">
          <strong>
            {!text ? "No README evidence available yet. Compatibility is unknown." : problems.length
              ? problems.join(" · ")
              : "Compatibility unconfirmed. Check the requirements below."}
          </strong>
        </p>
        <ul>
          {[
            [os, system],
            ["RAM", memory],
            ["GPU", accelerator],
            ["Storage", drive],
            ["API access", key],
            ["Local hosting", hosting],
          ].map(([label, hint]) => (
            <li key={label}>
              <strong>{label}</strong> — {hint || "No explicit mention found"}
            </li>
          ))}
        </ul>
        <p>
          Mentions can refer to optional features. Check{" "}
          <a className="accent" href={r.github_url + "#readme"}>
            the source README
          </a>{" "}
          for context and the complete setup.
        </p>
        <h2>{os} installation guide</h2>
        <p>
          Open {os === "Windows" ? "PowerShell" : "Terminal"} with Git
          installed. Clone the project into a new directory.
        </p>
        <pre>
          {"git clone " +
            r.github_url +
            ".git" +
            String.fromCharCode(10) +
            "cd " +
            r.repository.split("/")[1]}
        </pre>
        <p>
          Inspect the files and license first.{" "}
          {r.tools.length
            ? "Check the required versions for " + r.tools.join(", ") + ". "
            : ""}
          {os === "Windows"
            ? "Check whether the maintainers require WSL."
            : os === "macOS"
              ? "Confirm support for your Mac’s processor."
              : "Check your distribution’s package requirements."}
        </p>
        {examples.length > 0 && (
          <>
            <p>README examples · review before use</p>
            <pre>{examples.join(String.fromCharCode(10))}</pre>
          </>
        )}
      </details>
      <details className="audit" onToggle={(e) => show(e.currentTarget.open)}>
        <summary>Repository timeline · latest releases</summary>
        {history && <Releases r={r} />}
      </details>
    </>
  );
}
export function ReadmeSummary({ text }: { text: string }) {
  const lines = text
    .replace(/^\x60\x60\x60[\s\S]*?^\x60\x60\x60.*$/gm, "")
    .split(/\r?\n/)
    .map((s) =>
      s
        .trim()
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*_\x60]/g, ""),
    )
    .filter(
      (s) =>
        s.length >= 36 && s.length < 500 && !/^(?:[#![<>|]|https?:)/.test(s),
    );
  return (
    <details>
      <summary>README at a glance</summary>
      <p>{lines[0] || "No short overview found. See the full text below."}</p>
      {lines
        .slice(1)
        .filter((l) => /install|getting started|requires|quick start/i.test(l))
        .slice(0, 2)
        .map((s, i) => (
          <p key={i}>{s}</p>
        ))}
      <small>Extracted from the project README.</small>
    </details>
  );
}

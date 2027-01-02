"use client";
import { useLibrary } from "./shell";
export function Copy({ label, text, onCopied }: { label: string; text: () => string; onCopied?: () => void }) {
  const { notice } = useLibrary();
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text());
          onCopied?.();
          notice("Copied to clipboard");
        } catch {
          notice("Clipboard blocked. Allow copying in your browser.");
        }
      }}
    >
      {label}
    </button>
  );
}
export function promptFor(ids: string[], goal: string) {
  return [
    "Plan a starter project for " + (goal || "my project") + ".",
    "Evaluate these repositories:",
    ...ids.map((id) => "- https://github.com/" + id),
    "Check the current READMEs, licenses, runtime requirements and compatibility. Explain the role of each tool, any overlap and trade-offs. Propose a minimal working example with setup, environment variable names, tests and a rollback plan. Ask before making changes. Avoid secrets.",
  ].join("\n");
}
export function Stack() {
  const { stack, change } = useLibrary();
  if (!stack.length) return null;
  return (
    <aside className="bundle row" aria-label="Stack builder">
      <strong>Stack {stack.length}/4</strong>
      {stack.map((id) => (
        <button title={id} key={id} onClick={() => change("stack", id)}>
          {id.split("/")[1]} ×
        </button>
      ))}
      <Copy
        label="Copy Stack Prompt"
        text={() => promptFor(stack, "a combined stack")}
      />
    </aside>
  );
}

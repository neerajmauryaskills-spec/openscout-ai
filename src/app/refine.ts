import { languages, validId } from "./filters";
import { keywords } from "./keywords";
export function refineURL(raw: string, force = false) {
  const original = raw.trim().slice(0, 500);
  const repo = original
    .match(
      /^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w-]+\/[\w.-]+)(?:[/?#].*)?$/i,
    )?.[1]
    ?.replace(/\.git$/i, "");
  if (repo && validId(repo)) return "/repository/" + repo + "?alternatives=1";
  if (/^(?:https?:\/\/)?(?:www\.)?github\.com\//i.test(original))
    return "/search";
  const alternatives: Record<string, string> = {
    cursor: "ai coding agent",
    postman: "api client",
    notion: "note taking",
    figma: "design editor",
    slack: "team chat",
    trello: "kanban",
    photoshop: "image editor",
    chatgpt: "local chatbot",
    zapier: "workflow automation",
  };
  const brand = Object.keys(alternatives).find(
    (k) =>
      original.toLowerCase() === k ||
      (/alternativ|जैसा|जैसी|विकल्प|jaisa|jaisi/i.test(original) &&
        original.toLowerCase().split(/\s+/).includes(k)),
  );
  let q = (brand ? alternatives[brand] : keywords(original))
    .replace(/\b(pythn|pyhton|phyton)\b/g, "python")
    .replace(/\b(javscript|javascritp)\b/g, "javascript")
    .replace(/(^|\s)js\b/g, "$1javascript")
    .replace(/\b(chat bot|chat-bot)\b/g, "chatbot")
    .replace(/\b(pentesting|penetration testing)\b/g, "pentest")
    .replace(/\b(?:ai )?coding agents?\b/g, "coding agent")
    .replace(/\bai agent\b/g, "ai agents")
    .replace(/\b(cyber security|cybersecur(i?ty|tiy))\b/g, "cybersecurity")
    .replace(
      /\b(please|i want to|help me|find me|looking for|can you|show me|open source|repos?)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
  const p = new URLSearchParams();
  const language = languages.find((l) =>
    q.split(" ").includes(l.toLowerCase()),
  );
  if (language && q !== language.toLowerCase()) {
    p.set("language", language);
    q = q
      .split(" ")
      .filter((t) => t !== language.toLowerCase())
      .join(" ");
  }
  if (/\bmit\b/.test(q)) {
    p.set("license", "MIT");
    q = q.replace(/\bmit\b/g, "").trim();
  }
  if (
    /\b(cyber|cybersecurity|security|pentest|infosec|osint|vulnerability-scanner)\b/.test(
      q,
    )
  ) {
    p.set("topic", "cybersecurity");
    q = q.replace(/\b(cyber|test|cybersecurity)\b/g, "").trim() || "security";
  } else if (
    /\brag\b/.test(q) ||
    (/\bpdf\b/.test(q) && /chat|read|ask/.test(q))
  ) {
    p.set("topic", "rag");
    q = q.replace(/\bread\b/g, "").trim();
  } else if (/\b(claude|codex|mcp|coding[ -]agent|ai agents?)\b/.test(q)) {
    p.set("topic", "ai-agents");
    if (q === "ai agents") q = "agent";
  }
  q = q.replace(/\s+/g, " ").trim();
  if (force || p.size || q !== original.toLowerCase())
    p.set("original", original);
  p.set("q", p.has("original") ? q || original : original);
  return "/search?" + p;
}

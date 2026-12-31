export const languages = [
  "Python",
  "JavaScript",
  "TypeScript",
  "Java",
  "Go",
  "Rust",
  "C++",
];
export const topics = [
  "artificial-intelligence",
  "machine-learning",
  "web-development",
  "mobile-development",
  "devops",
  "cybersecurity",
  "data-engineering",
  "automation",
  "developer-tools",
  "data-science",
  "ai",
  "ai-agents",
  "rag",
];
export const filters: Record<string, string[]> = {
  language: [...languages, "Other"],
  stars: ["0", "100", "500", "1000", "5000", "10000"],
  updated: ["1", "7", "30", "90", "365"],
  license: ["MIT", "Apache-2.0", "GPL", "BSD", "Other", "Unknown"],
  status: ["Active", "Archived", "Recently Updated"],
  topic: topics,
  sort: [
    "Best Match",
    "Most Stars",
    "Recently Updated",
    "Most Forks",
    "OpenScout Score",
  ],
};
export const validId = (id: unknown): id is string =>
  typeof id === "string" &&
  /^[\w-]{1,100}\/(?!\.{1,2}$)[\w.-]{1,100}$/.test(id);
export const rising = "Rising Gems (30–90d)";
export const periods = ["Today", "This Week", "This Month", rising];
export const goals = [
  "All Goals",
  "College / Portfolio",
  "Hackathon MVP",
  "Commercial / SaaS",
  "Self-Hosted",
];
export const aliases: Record<string, string[]> = {
  cybersecurity: [
    "security",
    "pentest",
    "osint",
    "infosec",
    "vulnerability-scanner",
  ],
  "ai-agents": ["claude", "codex", "mcp", "coding-agent", "ai-agent"],
  rag: ["retrieval-augmented-generation"],
};

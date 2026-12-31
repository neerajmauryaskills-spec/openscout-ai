export const categories = [
  {
    slug: "artificial-intelligence",
    name: "Artificial Intelligence",
    summary: "Agents and language models",
    title: "AI Agents and Language Models on GitHub",
    description:
      "Explore AI Agents and Language Models on GitHub. Compare licenses, languages and activity, then review RAG chatbot and coding agent projects in OpenScout AI.",
    guide:
      "Which model providers does the example use? Check whether it runs locally, where prompts go and how you can limit tool calls.",
    queries: ["RAG chatbot", "coding agent"],
  },
  {
    slug: "machine-learning",
    name: "Machine Learning",
    summary: "Training and inference",
    title: "Machine Learning Libraries on GitHub",
    description:
      "Explore Machine Learning Libraries on GitHub. Compare licenses, languages and activity, then review model evaluation and image classification projects.",
    guide:
      "Can you reproduce the reported results? Look for a fixed dataset split, a pinned training environment and the hardware needed for inference.",
    queries: ["model evaluation", "image classification"],
  },
  {
    slug: "web-development",
    name: "Web Development",
    summary: "Frameworks and interfaces",
    title: "Web Development Frameworks on GitHub",
    description:
      "Explore Web Development Frameworks on GitHub. Compare licenses, languages and activity, then review React dashboard and Next.js starter projects.",
    guide:
      "Trace a request from the browser to the server. Check which routes need a running backend and whether the deployment example fits your hosting plan.",
    queries: ["React dashboard", "Next.js starter"],
  },
  {
    slug: "mobile-development",
    name: "Mobile Development",
    summary: "Native and cross-platform apps",
    title: "Mobile App Development Kits on GitHub",
    description:
      "Explore Mobile App Development Kits on GitHub. Compare licenses, languages and activity, then review Flutter app and React Native projects in OpenScout AI.",
    guide:
      "Check the minimum OS version and which native modules need platform-specific setup. Try a release build on the oldest device you support.",
    queries: ["Flutter app", "React Native"],
  },
  {
    slug: "devops",
    name: "DevOps",
    summary: "Infrastructure and delivery",
    title: "DevOps and Deployment Tools on GitHub",
    description:
      "Explore DevOps and Deployment Tools on GitHub. Compare licenses, languages and activity, then review Kubernetes deployment and Terraform modules projects.",
    guide:
      "Read the sample pipeline before running it. Check which permissions it requests, where it stores state and how a failed deployment is rolled back.",
    queries: ["Kubernetes deployment", "Terraform modules"],
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    summary: "Defensive tools and auditing",
    title: "Defensive Cybersecurity Tools on GitHub",
    description:
      "Explore Defensive Cybersecurity Tools on GitHub. Compare licenses, languages and activity, then review log monitoring and dependency audit projects.",
    guide:
      "Look for supported log formats, sample alerts and a documented way to tune false positives. Check how updates to detection rules are distributed.",
    queries: ["log monitoring", "dependency audit"],
  },
  {
    slug: "data-engineering",
    name: "Data Engineering",
    summary: "Pipelines and storage",
    title: "Data Engineering Pipelines on GitHub",
    description:
      "Explore Data Engineering Pipelines on GitHub. Compare licenses, languages and activity, then review batch processing and stream processing projects.",
    guide:
      "What happens when a batch fails halfway through? Look for checkpoints, replay behavior and examples that handle schema changes without losing records.",
    queries: ["batch processing", "stream processing"],
  },
  {
    slug: "automation",
    name: "Automation",
    summary: "Scripts and workflows",
    title: "Workflow Automation Tools on GitHub",
    description:
      "Explore Workflow Automation Tools on GitHub. Compare licenses, languages and activity, then review Python automation and task scheduler projects.",
    guide:
      "Can a job run twice without duplicating its work? Check for dry runs, retry limits and clear error reports before scheduling a recurring task.",
    queries: ["Python automation", "task scheduler"],
  },
  {
    slug: "developer-tools",
    name: "Open-Source Tools",
    summary: "Utilities for developers",
    title: "Developer Tools and CLI Apps on GitHub",
    description:
      "Explore Developer Tools and CLI Apps on GitHub. Compare licenses, languages and activity, then review code formatter and terminal tools projects.",
    guide:
      "Try the smallest documented workflow in a clean project. Check that configuration can be shared across machines and that CI runs without interactive prompts.",
    queries: ["code formatter", "terminal tools"],
  },
  {
    slug: "ai-agents",
    name: "AI Agents",
    summary: "Coding agents and MCP",
    title: "AI Coding Agents and MCP Tools on GitHub",
    description:
      "Compare open-source coding agents and MCP tools on GitHub. Review Claude and Codex integrations, check model requirements and inspect permission controls.",
    guide:
      "Which actions require approval? Review access to files and connected tools before running an agent.",
    queries: ["claude", "codex", "mcp"],
  },
  {
    slug: "rag",
    name: "Retrieval and RAG",
    summary: "PDF chat and document search",
    title: "GitHub RAG Projects for PDF Chat and Search",
    description:
      "Find retrieval and PDF chat projects on GitHub. Check supported document formats, embedding models, citations and local deployment options before choosing.",
    guide:
      "Can you trace an answer to the correct page? Try a document with tables and verify the quoted passages.",
    queries: ["pdf chat", "document retrieval"],
  },
] as const;

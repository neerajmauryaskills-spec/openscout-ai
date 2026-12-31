export const sections = {
  alternatives: "Open-source alternatives",
  compare: "Project comparisons",
  best: "Best projects by task",
};

export type Section = keyof typeof sections;

export const guides = [
  {
    section: "alternatives",
    slug: "cursor",
    title: "Open-Source Cursor Alternatives for Coding",
    description: "Compare Aider and Cline as open-source Cursor alternatives. Choose a terminal or editor workflow, check model costs and try a small migration exercise.",
    answer: "Keep your current editor and try Cline for a guided coding session, or use Aider if you prefer reviewing changes as Git commits in a terminal. Both let you try a different workflow without migrating a whole team.",
    question: "Which part of Cursor do you use most?",
    reason: "For multi-file edits, test how easily you can limit context and inspect the diff. If you depend on inline completions, test that separately. Agent-driven changes and as-you-type suggestions solve different problems.",
    items: [
      {
        id: "Aider-AI/aider",
        label: "Aider for a Git workflow",
        detail: "Start in a throwaway branch and select the files involved in a small fix. Aider’s Git integration makes it easy to inspect a commit or undo an edit. It suits developers who already review changes from the shell."
      },
      {
        id: "cline/cline",
        label: "Cline for editor-based review",
        detail: "Open a project in VS Code and ask Cline to explain its plan before editing. Keep command approvals enabled while you evaluate it. Count how often you need to switch away from the editor to understand a change."
      }
    ],
    exercise: "Try one change before switching",
    steps: "Ask each tool to add an empty state to the same list component and write a test. Start from the same commit. Compare tests passed, unrelated files touched and provider charges. Open-source clients may still require paid model access.",
    query: "coding agent"
  },
  {
    section: "alternatives",
    slug: "postman",
    title: "Open-Source Postman Alternatives for APIs",
    description: "Compare Bruno and Hoppscotch for API testing. See how local collections, Git reviews and browser requests affect a move away from Postman for your team.",
    answer: "Choose Bruno when API requests should travel with the code in Git. Start with Hoppscotch when a teammate needs to send a request from a browser with little setup.",
    question: "What needs to survive a migration?",
    reason: "Make an inventory of environments, authentication, scripts and assertions. A collection that imports successfully can still send different headers or skip a test. Start with one representative folder.",
    items: [
      {
        id: "usebruno/bruno",
        label: "Bruno for versioned collections",
        detail: "Bruno keeps collections on disk. Put a sample beside your service and review a changed header in a pull request. Its CLI can run the collection in CI, so reviewers can see whether the example still works."
      },
      {
        id: "hoppscotch/hoppscotch",
        label: "Hoppscotch for interactive exploration",
        detail: "Use the web client for quick requests or explore self-hosting for a shared workspace. Try your actual development endpoint early. Browser cross-origin rules can affect requests that succeed in a desktop client."
      }
    ],
    exercise: "Check a migration with three requests",
    steps: "Replay a public GET, an authenticated request with test credentials and an expected validation failure against a sandbox. Compare response bodies and assertions with your old collection. Keep tokens out of exported files.",
    query: "API testing"
  },
  {
    section: "compare",
    slug: "langchain-vs-llamaindex",
    title: "LangChain vs LlamaIndex for RAG and Agents",
    description: "Compare LangChain and LlamaIndex for retrieval and AI agents. Use a repeatable document test to assess source accuracy, tool selection and integration effort.",
    answer: "Start with LlamaIndex if the hardest part is finding the right passage in messy documents. Start with LangChain if the application must choose among tools and act on what it finds. Both can support retrieval and agents.",
    question: "Where does your prototype fail?",
    reason: "Trace a wrong answer back to its input. A missing paragraph points to ingestion or retrieval. A correct paragraph followed by a wrong action points to tool selection. Fix the failing step before replacing a framework.",
    items: [
      {
        id: "langchain-ai/langchain",
        label: "LangChain for tool selection",
        detail: "Give an agent a document search tool and an order lookup tool. Log the tool name and arguments for each question. This shows whether your tool descriptions distinguish policy questions from requests about a specific order."
      },
      {
        id: "run-llama/llama_index",
        label: "LlamaIndex for document retrieval",
        detail: "Load a small manual through a reader, build an index and inspect the returned passages before asking for an answer. Keep page identifiers so a reviewer can trace each claim back to a paragraph."
      }
    ],
    exercise: "Run a controlled retrieval test",
    steps: "Pick ten questions with known source passages and two the documents cannot answer. Hold the model, corpus and retrieval limit constant. Count how often the right passage appears in the first three results and how often the system declines the two unanswerable questions.",
    query: "retrieval agents"
  },
  {
    section: "compare",
    slug: "fastapi-vs-django",
    title: "FastAPI vs Django for Python Web Projects",
    description: "Compare FastAPI and Django for Python projects. Decide between a typed API and a database-backed web app using a realistic inventory feature as a test.",
    answer: "Choose FastAPI for a service whose main deliverable is a documented HTTP API. Choose Django when staff also need a browser interface to maintain records and manage access.",
    question: "Who will update the data?",
    reason: "Consider a stock service. A mobile client needs a predictable JSON response. A warehouse manager may also need to correct a quantity, filter records and restrict who can edit them. Include both workflows when estimating work.",
    items: [
      {
        id: "fastapi/fastapi",
        label: "FastAPI for an API contract",
        detail: "Declare a quantity as an integer and describe the response with a Python type. Inspect the generated OpenAPI schema with a client developer. Plan separately for storage and any staff interface."
      },
      {
        id: "django/django",
        label: "Django for an internal application",
        detail: "Define a stock item as a model and register it with Django’s admin. Check whether staff permissions and list filters cover the workflow. A customer-facing checkout still deserves its own interface."
      }
    ],
    exercise: "Prototype the same stock adjustment",
    steps: "Create one item, reject a negative quantity and let only a manager adjust stock. Test simultaneous updates. Compare the extra packages, custom screens and permission checks required to deliver the whole workflow.",
    query: "python web"
  },
  {
    section: "best",
    slug: "ai-coding-agents",
    title: "Best Open-Source AI Coding Agents on GitHub",
    description: "Explore three open-source AI coding agents for Git workflows, editor review and tool integrations. Compare repository activity and try the same task in each.",
    answer: "For a first experiment with an existing Git project, try Aider. Pick Cline if you prefer reviewing steps inside the editor, or goose if your task crosses several tools.",
    question: "How we ordered these picks",
    reason: "We prioritized a reversible first edit in a Git repository, followed by visibility into each step and then flexibility across tools. This is an editorial shortlist based on documented workflows. We have no benchmark scores for model accuracy.",
    items: [
      {
        id: "Aider-AI/aider",
        label: "Aider for small, reversible changes",
        detail: "A terminal session and a Git diff are enough to review an isolated patch. This ranks first for a developer fixing a small bug who wants a clear rollback point. A visual review workflow may suit a different team."
      },
      {
        id: "cline/cline",
        label: "Cline for supervised editor sessions",
        detail: "Use the IDE extension to follow changes across files and inspect proposed commands. The extra review steps are useful while learning a codebase, though they can interrupt a tightly scoped fix."
      },
      {
        id: "aaif-goose/goose",
        label: "Goose for tasks across tools",
        detail: "Goose offers a desktop app and CLI with MCP connections. Try it when the task involves another tool as well as source files. Setting up those connections adds work for a simple patch."
      }
    ],
    exercise: "Compare patches fairly",
    steps: "Use a disposable copy of a repository with one failing test. Give each agent the same prompt, model where supported and time limit. Record whether it fixes the test, changes unrelated code or needs manual help. Review the diff before accepting it.",
    query: "coding agent"
  },
  {
    section: "best",
    slug: "python-for-beginners",
    title: "Best Python GitHub Projects for Beginners",
    description: "Find Python repositories for beginners with short examples, practice exercises and algorithms. Follow a three-step plan from reading code to writing tests.",
    answer: "Start with learn-python to see one idea at a time. Move to Exercism when you want feedback from tests. Explore The Algorithms after you can write a function and explain its output.",
    question: "How we chose a learning order",
    reason: "We prioritized examples you can change in a few minutes, then independent practice with a clear success condition, then problems that require reasoning about efficiency. Skip the first step if you can already write loops and functions.",
    items: [
      {
        id: "trekhleb/learn-python",
        label: "Learn Python by changing examples",
        detail: "Pick a script about lists. Predict its output, change one value and run it again. Write down why the output changed. Small examples make it easier to isolate a misunderstanding."
      },
      {
        id: "exercism/python",
        label: "Exercism for independent practice",
        detail: "Choose a concept exercise and read the expected behavior before opening a solution. Run the tests, fix one failure and add an edge case of your own. Use the track instructions for local setup."
      },
      {
        id: "TheAlgorithms/Python",
        label: "The Algorithms for deeper practice",
        detail: "Read a search implementation after writing your own version. Trace what happens with an empty list, duplicates and a missing target. Check whether the algorithm assumes sorted input."
      }
    ],
    exercise: "Build a tiny project this weekend",
    steps: "Write a function that counts words in a sentence. Test empty text, mixed case and repeated words. Then return the three most common words and explain what happens when two counts tie.",
    query: "python"
  }
] as const;

export const guidePath = (guide: (typeof guides)[number]) =>
  "/" + guide.section + "/" + guide.slug;

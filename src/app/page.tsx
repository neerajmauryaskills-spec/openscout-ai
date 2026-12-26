import Link from "next/link";
import { pageMetadata } from "./site";
import {
  Bot,
  BrainCircuit,
  Globe,
  Smartphone,
  Cloud,
  ShieldCheck,
  Database,
  Workflow,
  Terminal,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { SearchBox, Trending, History } from "./discovery";
import { Results, Method } from "./cards";
import { topics, languages } from "./filters";
const categories = [
  "Artificial Intelligence",
  "Machine Learning",
  "Web Development",
  "Mobile Development",
  "DevOps",
  "Cybersecurity",
  "Data Engineering",
  "Automation",
  "Open-Source Tools",
];
const descriptions = [
  "Agents and language models",
  "Training and inference",
  "Frameworks and interfaces",
  "Native and cross-platform apps",
  "Infrastructure and delivery",
  "Defensive tools and auditing",
  "Pipelines and storage",
  "Scripts and workflows",
  "Utilities for developers",
];
export const metadata = pageMetadata(
  "/",
  "Find and compare open-source GitHub projects",
  "Search GitHub by project idea, filter by language and license, and compare up to four repositories by relevance, activity and community adoption.",
);

export default function Home() {
  return (
    <>
      <div className="hero">
        <div className="eyebrow">
          <Sparkles /> GitHub repository intelligence
        </div>
        <h1>
          Discover Open Source.
          <br />
          <span>Build Something Extraordinary.</span>
        </h1>
        <p>
          Find, analyze, compare, and explore the best open-source projects for
          your next big idea.
        </p>
        <SearchBox hero />
      </div>
      <Trending home />
      <section>
        <h2>Explore by Category</h2>
        <div className="grid">
          {[
            Bot,
            BrainCircuit,
            Globe,
            Smartphone,
            Cloud,
            ShieldCheck,
            Database,
            Workflow,
            Terminal,
          ].map((Icon, i) => (
            <Link
              className="panel row category"
              key={i}
              href={"/search?topic=" + topics[i] + "&sort=Most+Stars"}
            >
              <Icon />
              <div className="grow">
                <strong>{categories[i]}</strong>
                <small>{descriptions[i]}</small>
              </div>
              <ArrowUpRight aria-label="Explore" />
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2>Popular Developer Technologies</h2>
        <div className="row chips">
          {[...languages, "React", "Docker", "Next.js", "PostgreSQL"].map(
            (t) => (
              <Link
                key={t}
                href={
                  "/search?" +
                  (languages.includes(t) ? "language=" : "q=") +
                  encodeURIComponent(t) +
                  "&sort=Most+Stars"
                }
              >
                {t}
              </Link>
            ),
          )}
        </div>
      </section>
      <section>
        <h2>How OpenScout Works</h2>
        <div className="grid">
          {[
            "Describe your idea",
            "Inspect the evidence",
            "Compare your shortlist",
          ].map((t, i) => (
            <div className="panel" key={t}>
              <strong>
                0{i + 1} / {t}
              </strong>
              <p>
                {
                  [
                    "Search public GitHub projects by feature, stack or topic.",
                    "Check term matches, activity, license and README details.",
                    "Save projects here and compare up to four against one requirement.",
                  ][i]
                }
              </p>
            </div>
          ))}
        </div>
        <Method />
      </section>
      <section>
        <h2>Featured Open-Source Projects</h2>
        <p>Developer tools ranked by total GitHub stars</p>
        <Results
          params={{ topic: "developer-tools", sort: "Most Stars" }}
          limit={3}
        />
      </section>
      <History />
    </>
  );
}

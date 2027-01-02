import { Waves } from "./waves";
import { DiscoveryTools } from "./toolkit";
import Link from "next/link";
import { metadataFor } from "./site";
import { StructuredData } from "./structured-data";
import { categories } from "./categories";
import { sections, guides, guidePath } from "./guides";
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
  Layers,
  BookOpen,
} from "lucide-react";
import { SearchBox, Trending, History } from "./discovery";
import { Results, Method } from "./cards";
import { languages } from "./filters";
export const metadata = metadataFor("/");
export default function Home() {
  return (
    <>
      <StructuredData />
      <div className="hero">
        <Waves />
        <div className="eyebrow">
          <Sparkles aria-hidden="true" /> GitHub repository intelligence
        </div>
        <h1>
          Discover Open Source.
          <br />
          <span>Build Something Extraordinary.</span>
        </h1>
        <p>
          Find and compare open-source GitHub repositories for your next big
          idea.
        </p>
        <SearchBox hero />
      </div>
      <DiscoveryTools />
      <section>
        <div className="between">
          <h2>Explore by Category</h2>
          <Link className="accent" href="/search?hidden=1">
            Hidden Gems →
          </Link>
        </div>
        <div className="grid category-list">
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
            Layers,
            BookOpen,
          ].map((Icon, i) => (
            <Link
              className="panel row category"
              key={i}
              href={"/category/" + categories[i].slug}
            >
              <Icon aria-hidden="true" />
              <div className="grow">
                <strong>{categories[i].name}</strong>
                <small>{categories[i].summary}</small>
              </div>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
      <Trending home />
      <section>
        <h2>Developer guides</h2>
        <div className="grid">
          {Object.entries(sections).map(([path, label]) => (
            <div className="panel" key={path}>
              <h3>
                <Link href={"/" + path}>{label} →</Link>
              </h3>
              {guides
                .filter((g) => g.section === path)
                .map((g) => (
                  <p key={g.slug}>
                    <Link href={guidePath(g)} className="accent">
                      {g.title}
                    </Link>
                  </p>
                ))}
            </div>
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
        <div className="row chips">
          <Link href="/search">Search repositories</Link>
          <Link href="/features">Features</Link>
          <Link href="/about">About OpenScout AI</Link>
        </div>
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

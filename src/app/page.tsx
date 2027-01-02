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
import { SearchBox, History } from "./discovery";
import { DailyTools } from "./daily-tools";

export const metadata = metadataFor("/");
export default function Home() {
  return (
    <>
      <StructuredData />
      <div className="hero">
        <Waves />
        <div className="eyebrow">
          <Sparkles aria-hidden="true" /> Open-source software finder
        </div>
        <h1>
          Find free alternatives
          <br />
          <span>to paid software.</span>
        </h1>
        <p>
          Search GitHub by app, task or repository URL. Compare licenses, activity and features before you switch.
        </p>
        <SearchBox hero />
        <small style={{display:"block",marginTop:16}}>
          No account, payment or API key required.{" "}
          <Link className="accent" href="/about">Built by Neeraj Maurya</Link>
          {" · "}<Link className="accent" href="/safety">Safety &amp; downloads</Link>
        </small>
      </div>
      <DailyTools />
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
      <History />
    </>
  );
}

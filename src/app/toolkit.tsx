import Link from "next/link";
import { ArrowUpRight, Store, Swords, Layers, Calculator, GraduationCap, Laptop, Clapperboard, Cloud } from "lucide-react";
import "./discovery-tools.css";

const tools = [
  ["/store", "App Store", "Explore 10 software alternatives", Store],
  ["/battle", "Daily Repo Battle", "Pick a repo and build a streak", Swords],
  ["/build", "Build My Project", "Plan a stack around your idea", Layers],
  ["/savings-calculator", "Savings Calculator", "Estimate first-year software costs", Calculator],
  ["/student-projects", "Student Project Hub", "Find a project for your portfolio", GraduationCap],
  ["/compatibility", "Can I Run This?", "Check a repo against your laptop", Laptop],
  ["/reel-maker", "Reel Maker", "Create songs, mix music and export vertical video", Clapperboard],
  ["/free-apis", "Free APIs", "Get your own cloud and AI keys or try APIs without a key", Cloud],
] as const;

export function DiscoveryTools() {
  return <section className="discover-tools" id="tools">
    <h2>Try without typing</h2>
    <div className="discover-cards">
      {tools.map(([url,title,subtitle,Icon]) => (
        <Link key={url} href={url} className={url === "/reel-maker" || url === "/free-apis" ? "reel-entry" : undefined}>
          <span className="discover-icon"><Icon aria-hidden="true"/></span>
          <span><strong>{title}</strong><small>{subtitle}</small></span>
          {url === "/reel-maker" && <span className="reel-wave" aria-hidden="true">
            {Array.from({length: 50}, (_, i) => <i key={i} style={{height: 5 + (i * 13 % 29)}}/>)}
          </span>}
          <ArrowUpRight aria-hidden="true"/>
        </Link>
      ))}
    </div>
  </section>;
}

export function ToolPage({path, children}: {path: (typeof tools)[number][0]; children: React.ReactNode}) {
  const tool = tools.find(t => t[0] === path)!;
  const Icon = tool[3];
  return <div className="tool-page">
    <Link className="accent" href="/#tools">← All tools</Link>
    <h1><span className="discover-icon"><Icon aria-hidden="true"/></span>{tool[1]}</h1>
    {children}
    <div className="row chips" aria-label="More tools">
      {tools.filter(t=>t!==tool).map(([url,title])=><Link key={url} href={url}>{title}</Link>)}
    </div>
  </div>;
}

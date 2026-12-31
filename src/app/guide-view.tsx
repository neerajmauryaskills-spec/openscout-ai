import Link from "next/link";
import { notFound } from "next/navigation";
import { guides, guidePath, sections, type Section } from "./guides";
import { pageMetadata } from "./site";
import { Matrix } from "./library";

export function GuideList({ section }: { section: Section }) {
  return (
    <section>
      <h2>{sections[section]}</h2>
      {guides.filter((g) => g.section === section).map((g) => (
        <article key={g.slug} className="panel">
          <h3><Link className="accent" href={guidePath(g)}>{g.title}</Link></h3>
          <p>{g.answer}</p>
        </article>
      ))}
    </section>
  );
}

type Props = { params: Promise<{ slug: string }> };

function lookup(section: Section, slug: string) {
  return guides.find((g) => g.section === section && g.slug === slug) ?? notFound();
}

export function guideRoutes(section: Section) {
  return {
    params: () => guides.filter((g) => g.section === section).map(({ slug }) => ({ slug })),
    async metadata({ params }: Props) {
      const g = lookup(section, (await params).slug);
      return pageMetadata(guidePath(g), g.title, g.description);
    },
    async Page({ params }: Props) {
      const g = lookup(section, (await params).slug);
      return (
        <>
          <article className="guide">
            <Link href={"/" + section}>← {sections[section]}</Link>
            <h1>{g.title}</h1>
            <p>{g.answer}</p>
            <h2>{g.question}</h2>
            <p>{g.reason}</p>
            {g.items.map(({ id, label, detail }, i) => (
              <section key={id} className="panel">
                <h2>{section === "best" && (i + 1) + ". "}{label}</h2>
                <p>{detail}</p>
                <a href={"https://github.com/" + id}>{id} on GitHub ↗</a>
              </section>
            ))}
            <h2>{g.exercise}</h2>
            <p>{g.steps}</p>
            <Link href={"/search?q=" + encodeURIComponent(g.query)}>Find more {g.query} projects →</Link>
          </article>
          <section>
            <h2>Compare current GitHub data</h2>
            <p>
              {section === "best" && "Projects below are sorted by total stars. "}
              GitHub data may be cached for five minutes. Scores use the search
              terms “{g.query}”. <Link className="accent" href="/methodology">How scores work</Link>
            </p>
            <Matrix ids={g.items.map((item) => item.id)} query={g.query} byStars={section === "best"} />
          </section>
          <section>
            <h2>Related guides</h2>
            <div className="row chips">
              {guides.filter((other) => other.slug !== g.slug &&
                (other.section === section || other.items.some((item) =>
                  g.items.some((project) => item.id === project.id)))).map((other) => (
                <Link key={other.slug} href={guidePath(other)}>{other.title}</Link>
              ))}
            </div>
          </section>
        </>
      );
    },
  };
}

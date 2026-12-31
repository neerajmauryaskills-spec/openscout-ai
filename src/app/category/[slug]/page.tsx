import Link from "next/link";
import { notFound } from "next/navigation";
import { categories } from "../../categories";
import { pageMetadata } from "../../site";
import { Shelf } from "../../shelf";
import { StructuredData } from "../../structured-data";
import { origin } from "../../site";
import picks from "../../../../data/curated.json";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return categories.map(({ slug }) => ({ slug }));
}
function findCategory(slug: string) {
  return categories.find((item) => item.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const item = findCategory((await params).slug);
  return pageMetadata("/category/" + item.slug, item.title, item.description);
}
export default async function Category({ params }: Props) {
  const item = findCategory((await params).slug);
  const filter = "/search?topic=" + item.slug;
  return (
    <>
      <StructuredData
        value={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: item.title,
          url: origin + "/category/" + item.slug,
          description: item.description,
        }}
      />
      <h1>{item.title}</h1>
      {picks
        .filter((c) => c.category === item.slug)
        .map((c) => (
          <p key={c.repo}>
            Curated ·{" "}
            <Link className="accent" href={"/repository/" + c.repo}>
              {c.repo}
            </Link>{" "}
            — {c.description}
          </p>
        ))}
      <p className="intro">{item.guide}</p>
      <div className="row chips">
        <Link href={filter + "&sort=Most+Stars"}>
          Filter {item.name} repositories
        </Link>
        {item.queries.map((q) => (
          <Link key={q} href={"/search?q=" + encodeURIComponent(q)}>
            {q}
          </Link>
        ))}
      </div>
      <section>
        <h2>Popular {item.name} projects</h2>
        <p>
          Public, unarchived repositories for <code>{item.slug}</code>, sorted
          by total GitHub stars.{" "}
          <Link className="accent" href="/methodology">
            How ranking works
          </Link>
        </p>
        <Shelf topic={item.slug} />
        <Link className="more" href="/compare">
          Compare your shortlist →
        </Link>
      </section>
      <section>
        <h2>Explore other categories</h2>
        <div className="row chips">
          {categories
            .filter((c) => c.slug !== item.slug)
            .map((c) => (
              <Link key={c.slug} href={"/category/" + c.slug}>
                {c.name}
              </Link>
            ))}
        </div>
      </section>
    </>
  );
}

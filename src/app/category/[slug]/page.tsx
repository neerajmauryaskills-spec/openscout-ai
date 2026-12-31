import Link from "next/link";
import { notFound } from "next/navigation";
import { categories } from "../../categories";
import { pageMetadata } from "../../site";
import { Results } from "../../cards";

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
      <h1>{item.title}</h1>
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
          Public, unarchived repositories tagged <code>{item.slug}</code>,
          sorted by total GitHub stars.{" "}
          <Link className="accent" href="/methodology">
            How ranking works
          </Link>
        </p>
        <Results params={{ topic: item.slug, sort: "Most Stars" }} limit={9} />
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

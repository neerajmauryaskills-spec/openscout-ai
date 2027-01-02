import { origin, brand, pages } from "./site";

const url = origin + "/";
const publisher = { "@id": url + "#organization" };
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      ...publisher,
      name: brand,
      url,
      logo: origin + "/apple-touch-icon.png",
      description: "Independent search and comparison tool for public GitHub repositories.",
      founder: { "@type": "Person", name: "Neeraj Maurya", url: origin + "/about" },
      sameAs: ["https://github.com/neerajmauryaskills-spec/openscout-ai"],
    },
    {
      "@type": "WebSite",
      "@id": url + "#website",
      name: brand,
      url,
      publisher,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: url + "search?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      isAccessibleForFree: true,
      "@id": url + "#application",
      name: brand,
      url,
      description: pages["/"][1],
      publisher,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      image: origin + "/social.png",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR", url },
    },
  ],
};
export function StructuredData({ value = graph }: { value?: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, "\\u003c"),
      }}
    />
  );
}

import { getBrands } from "@/lib/content";
import {
  businessNode,
  directorNode,
  jsonLdHtml,
  websiteNode,
} from "@/lib/schema";

/* Site-wide structured data for Google / Bing / LLM answer engines,
   rendered once in app/layout.tsx. One @graph with the three shared
   entities (see lib/schema.ts): the LocalBusiness (subtype
   SITE.businessType), the WebSite and the director (Person). Page-level
   schemas refer to them by @id. */
export default async function JsonLd() {
  const brands = await getBrands();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [businessNode(brands), websiteNode(), directorNode()],
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={jsonLdHtml(schema)}
    />
  );
}

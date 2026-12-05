import { jsonLdHtml } from "@/lib/schema";

/* Page-specific structured data (ProfilePage on /doctor, OfferCatalog
   on /menu, …). Nodes refer to the site-wide entities by @id — see
   lib/schema.ts. */
export default function PageJsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={jsonLdHtml({ "@context": "https://schema.org", ...data })}
    />
  );
}

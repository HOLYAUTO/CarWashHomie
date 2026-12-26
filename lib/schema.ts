/* schema.org builders shared by every JSON-LD component.

   The site-wide graph (components/JsonLd.tsx) defines three nodes with
   fixed @ids — the business, the website and the director — and every
   other schema (BlogPosting, ProfilePage, the /menu OfferCatalog)
   points at them by @id instead of repeating the facts. Search engines
   and LLM answer engines then merge them into one entity. */

import { BUSINESS, MAP, SITE, openDays } from "@/lib/constants";
import type {
  Brand,
  BodyCoating,
  InteriorCoating,
  PriceLine,
  WheelCoating,
} from "@/lib/content";

export const SCHEMA_ID = {
  business: `${SITE.url}/#business`,
  website: `${SITE.url}/#website`,
  director: `${SITE.url}/doctor#person`,
} as const;

/** Director profile — the facts shown on /doctor. */
export const DIRECTOR = {
  credentials: [{ name: "二級自動車整備士", category: "国家資格" }],
  knowsAbout: ["自動車整備", "研磨", "ボディコーティング", "内装コーティング", "カーディテーリング"],
  experience: "整備 / 磨き / コーティング 実務経験 約9年",
} as const;

export function businessNode(brands: Brand[]) {
  return {
    "@type": SITE.businessType,
    "@id": SCHEMA_ID.business,
    name: BUSINESS.nameJa,
    alternateName: [BUSINESS.nameEn, BUSINESS.nameEnKana],
    legalName: BUSINESS.nameFull,
    slogan: BUSINESS.tagline,
    description: SITE.description,
    url: SITE.url,
    image: `${SITE.url}${SITE.ogImage}`,
    logo: `${SITE.url}/logo.png`,
    telephone: BUSINESS.phoneIntl,
    email: BUSINESS.email,
    priceRange: "¥¥",
    currenciesAccepted: "JPY",
    taxID: BUSINESS.registrationNumber,
    address: {
      "@type": "PostalAddress",
      postalCode: BUSINESS.postalCode,
      addressCountry: "JP",
      addressRegion: BUSINESS.addressRegion,
      addressLocality: BUSINESS.addressLocality,
      streetAddress: BUSINESS.streetAddress,
    },
    ...(BUSINESS.geo && {
      geo: {
        "@type": "GeoCoordinates",
        latitude: BUSINESS.geo.latitude,
        longitude: BUSINESS.geo.longitude,
      },
    }),
    hasMap: MAP.place,
    areaServed: BUSINESS.areaServed.map((a) => ({ "@type": a.type, name: a.name })),
    /* dayOfWeek is derived from BUSINESS.closedDays — never list
       weekdays by hand here, or a closed-day change drifts out of
       sync with the visible hours. */
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: openDays(),
        opens: BUSINESS.opens,
        closes: BUSINESS.closes,
      },
    ],
    sameAs: [BUSINESS.instagramUrl, BUSINESS.xUrl, BUSINESS.lineUrl],
    founder: { "@id": SCHEMA_ID.director },
    employee: { "@id": SCHEMA_ID.director },
    /* From the admin-panel brand roster (same source as /brands and
       llms.txt), so a brand change shows up here too. */
    brand: brands.map((b) => ({ "@type": "Brand", name: b.name })),
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": SCHEMA_ID.website,
    name: BUSINESS.nameJa,
    alternateName: [BUSINESS.nameEn, BUSINESS.nameEnKana],
    url: SITE.url,
    description: SITE.description,
    inLanguage: "ja",
    publisher: { "@id": SCHEMA_ID.business },
  };
}

export function directorNode() {
  return {
    "@type": "Person",
    "@id": SCHEMA_ID.director,
    name: BUSINESS.operator,
    jobTitle: BUSINESS.operatorTitle,
    description: `${BUSINESS.nameJa} 院長。${DIRECTOR.experience}。`,
    url: `${SITE.url}/doctor`,
    image: `${SITE.url}${SITE.ogImage}`,
    worksFor: { "@id": SCHEMA_ID.business },
    knowsAbout: [...DIRECTOR.knowsAbout],
    hasCredential: DIRECTOR.credentials.map((c) => ({
      "@type": "EducationalOccupationalCredential",
      name: c.name,
      credentialCategory: c.category,
    })),
    sameAs: [BUSINESS.instagramUrl, BUSINESS.xUrl],
  };
}

/** Author reference for BlogPosting — name kept inline for parsers
    that don't resolve @id. */
export function directorRef() {
  return {
    "@type": "Person",
    "@id": SCHEMA_ID.director,
    name: BUSINESS.operator,
    url: `${SITE.url}/doctor`,
  };
}

/* ─────────────────────────── /menu prices ─────────────────────────── */

/** "198,000円〜" → {min:198000}; "33,000円〜77,000円" → {min, max};
    "要相談" → null. "+8,800円〜" (add-on) is read as 8,800. */
export function parseYen(price: string | null | undefined) {
  if (!price) return null;
  const nums = [...price.matchAll(/(\d{1,3}(?:,\d{3})+|\d+)\s*円/g)].map((m) =>
    Number(m[1].replace(/,/g, "")),
  );
  if (nums.length === 0) return null;
  const from = /〜|~|～/.test(price);
  if (nums.length >= 2) return { min: nums[0], max: nums[1] };
  return from ? { min: nums[0] } : { exact: nums[0] };
}

function offer(name: string, price: string | null | undefined, description?: string | null) {
  const p = parseYen(price);
  return {
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name,
      ...(description ? { description } : {}),
      provider: { "@id": SCHEMA_ID.business },
    },
    ...(p && {
      priceSpecification: {
        "@type": "PriceSpecification",
        priceCurrency: "JPY",
        ...("exact" in p ? { price: p.exact } : { minPrice: p.min }),
        ...("max" in p && p.max ? { maxPrice: p.max } : {}),
      },
    }),
  };
}

/** OfferCatalog for /menu, built from the same rows the page shows. */
export function menuCatalog(menu: {
  bodyCoatings: BodyCoating[];
  interiorCoatings: InteriorCoating[];
  interiorOptions: PriceLine[];
  glassCoatings: PriceLine[];
  wheelCoatings: WheelCoating[];
}) {
  const section = (name: string, items: ReturnType<typeof offer>[]) =>
    items.length > 0
      ? [{ "@type": "OfferCatalog", name, itemListElement: items }]
      : [];

  return {
    "@type": "OfferCatalog",
    "@id": `${SITE.url}/menu#catalog`,
    name: "施術メニュー・料金",
    url: `${SITE.url}/menu`,
    itemListElement: [
      ...section(
        "ボディコーティング",
        menu.bodyCoatings.map((c) =>
          offer(
            [c.name, c.class_label].filter(Boolean).join(" "),
            c.price,
            [c.duration && `施工期間 ${c.duration}`, c.features?.split("\n").join("・")]
              .filter(Boolean)
              .join("／") || null,
          ),
        ),
      ),
      ...section(
        "内装コーティング",
        menu.interiorCoatings.flatMap((r) => [
          offer(`内装コーティング 運転席のみ（${r.car_type}）`, r.price_driver),
          offer(`内装コーティング 運転席＋助手席（${r.car_type}）`, r.price_pair),
          offer(`内装コーティング 前後（${r.car_type}）`, r.price_full),
        ]),
      ),
      ...section(
        "内装オプション",
        menu.interiorOptions.map((r) => offer(r.label, r.price, r.note)),
      ),
      ...section(
        "ガラスコーティング",
        menu.glassCoatings.map((r) => offer(`ガラスコーティング ${r.label}`, r.price, r.note)),
      ),
      ...section(
        "ホイールコーティング",
        menu.wheelCoatings.map((r) =>
          offer(
            `ホイールコーティング ${[r.group_label, r.label].filter(Boolean).join(" ")}`,
            r.price,
            r.note,
          ),
        ),
      ),
    ],
  };
}

/** <script type="application/ld+json"> payload. `<` is escaped so
    CMS text can never close the script tag. */
export function jsonLdHtml(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

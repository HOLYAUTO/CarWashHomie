import ogPages from "@/lib/og-pages.json";

/* Central constants for business info — change once, propagate
   everywhere. Used across Navbar, Hero, Reservation, Access,
   Footer, tokusho, privacy, metadata / JSON-LD, FAQ, llms.txt etc. */

/* Weekday master: schema.org `dayOfWeek` (English) ↔ on-page label. */
export const WEEKDAYS = [
  { en: "Monday", ja: "月" },
  { en: "Tuesday", ja: "火" },
  { en: "Wednesday", ja: "水" },
  { en: "Thursday", ja: "木" },
  { en: "Friday", ja: "金" },
  { en: "Saturday", ja: "土" },
  { en: "Sunday", ja: "日" },
] as const;
export type Weekday = (typeof WEEKDAYS)[number]["en"];

export const BUSINESS = {
  /* Human-facing name — the ONLY name customers see (titles, body copy,
     FAQ, footer, share cards). Showing both names side by side made
     people think they were two different shops. */
  nameJa: "車の美容外科",
  /* Alias. Search engines get it through JSON-LD `alternateName`;
     /access shows it once in 会社概要, because structured data has to
     match something visible on the site. */
  nameEn: "Car Wash Homies",
  nameEnKana: "カーウォッシュホーミーズ",
  /* Full name for the legal notice (特商法) and JSON-LD `legalName`. */
  nameFull: "車の美容外科 Car Wash Homies",
  tagline: "車の寿命を延ばし、価値を守る",

  /* Contact */
  phone: "048-606-4977",
  phoneTel: "0486064977", // for tel: links
  phoneIntl: "+81-48-606-4977", // for JSON-LD `telephone`
  email: "japanesedetailergirl@gmail.com",
  instagramHandle: "japanese_detailer_girl",
  instagramUrl: "https://www.instagram.com/japanese_detailer_girl/",
  xHandle: "DetailerGirl",
  xUrl: "https://x.com/DetailerGirl",
  lineUrl: "https://lin.ee/VWxOKbP", // 公式LINE 友だち追加

  /* Address */
  postalCode: "339-0021",
  addressLine: "埼玉県さいたま市岩槻区末田2421-2",
  addressRegion: "埼玉県",
  addressLocality: "さいたま市岩槻区",
  streetAddress: "末田2421-2",
  /* Latitude / longitude for JSON-LD `geo` — decoded from the shop's
     Google Plus Code「WPHM+QC さいたま市、埼玉県」(8Q7XWPHM+QC, cell
     centre, ±7 m). Set to null to omit `geo`. */
  geo: { latitude: 35.929438, longitude: 139.733563 } as {
    latitude: number;
    longitude: number;
  } | null,
  /* Service style: work is done at the shop as a rule (on-site work
     only case by case, on request), and customers from anywhere are
     welcome. Feeds
     the FAQ, llms.txt and the 特商法 page. */
  visitPolicy: "施工は原則として店舗で行います（出張施工は状況によりご相談可）。県外・遠方からのご来店も大歓迎です。",
  /* Where customers come from — JSON-LD `areaServed`. Not a travel
     radius: the shop does not travel as a rule (see visitPolicy). */
  areaServed: [
    { type: "City", name: "さいたま市" },
    { type: "State", name: "埼玉県" },
    { type: "Country", name: "日本" },
  ] as const,
  /* One-line directions (IC / station / parking) — reused by llms.txt. */
  accessSummary:
    "東北自動車道「岩槻IC」から車で約10分／東武アーバンパークライン「岩槻駅」から車で約10分／店舗前に駐車スペースあり（大型車可）",

  /* Hours — the ONLY place to edit opening hours / closed days.
     The on-page labels, JSON-LD dayOfWeek, FAQ answers and llms.txt
     are all derived from these three values. */
  opens: "10:00",
  closes: "19:00",
  closedDays: ["Tuesday"] as readonly Weekday[],

  /* Legal */
  registrationNumber: "T8810011150208", // 適格請求書発行事業者登録番号

  /* Responsible person */
  operator: "中山 春香",
  operatorTitle: "二級自動車整備士",
} as const;

/** Weekdays the shop is open — feeds JSON-LD `dayOfWeek`. */
export function openDays(): Weekday[] {
  return WEEKDAYS.map((d) => d.en).filter(
    (d) => !BUSINESS.closedDays.includes(d),
  );
}

/** 「火曜日」「火曜日・水曜日」, or 「年中無休」 when never closed. */
export function closedDaysLabel(): string {
  if (BUSINESS.closedDays.length === 0) return "年中無休";
  return BUSINESS.closedDays
    .map((en) => `${WEEKDAYS.find((d) => d.en === en)?.ja ?? en}曜日`)
    .join("・");
}

/* Google Maps URLs — all built from the address string (never from
   hard-coded coordinates: that once pinned the wrong spot). */
const MAP_QUERY = encodeURIComponent(
  `〒${BUSINESS.postalCode} ${BUSINESS.addressLine}`,
);
export const MAP = {
  /** iframe src for the access map. */
  embed: `https://maps.google.com/maps?q=${MAP_QUERY}&hl=ja&z=16&output=embed`,
  /** Route guidance to the shop. */
  directions: `https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`,
  /** The shop on Google Maps — JSON-LD `hasMap`. */
  place: `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`,
} as const;

/** 「10:00 — 19:00」 */
export const hoursLabel = `${BUSINESS.opens} — ${BUSINESS.closes}`;

/* Brand-concept layer — the wording that carries THIS shop's concept
   (here: "車の美容外科"). When the site is reused for another shop,
   rewrite this block instead of hunting through the chrome components.
   See template/01-design.md. */
export const BRAND = {
  /** Short wordmark shown next to the logo (header / footer). */
  mark: "車の美容外科",
  /** Footer pitch, one sentence per item. */
  pitch: [
    "ただのコーティング屋さんじゃない、車の美容外科です。",
    "塗装状態・使用環境・年式を診断し、車両ごとに最適な施術計画をご提案。",
    "車の寿命を延ばし、価値を守ります。",
  ],
  /** Header CTA button (desktop). */
  ctaPrimary: "無料カウンセリング",
  /** CTA button at the bottom of the mobile menu. */
  ctaSecondary: "ご予約・ご相談",
  /** Logo file in /public. */
  logo: "/logo.png",
} as const;

export const SITE = {
  url: "https://carwashhomies.com",
  name: BUSINESS.nameJa,
  /* schema.org LocalBusiness subtype for components/JsonLd.tsx
     (e.g. AutomotiveBusiness / AutoWash / AutoRepair). */
  businessType: "AutomotiveBusiness",
  /** 業種 — one line, facts only (llms.txt). */
  businessCategory: "ボディコーティング・カーディテーリング専門店",
  /** Top-page title: 「地域＋業種 | 店名」. */
  defaultTitle:
    "さいたま市岩槻区のカーコーティング専門店 | 車の美容外科",
  /** One line under the hero heading: 地域＋業種 for first-time visitors. */
  heroLead: "さいたま市岩槻区のカーコーティング・磨き専門店",
  /** Site-wide <meta name="keywords">. */
  keywords: [
    "車の美容外科",
    "カーウォッシュホーミーズ",
    "カーコーティング",
    "コーティング",
    "洗車",
    "ディテーリング",
    "さいたま市",
    "岩槻",
    "ガラスコーティング",
  ],
  description:
    "埼玉県さいたま市岩槻区のカーコーティング専門店「車の美容外科」。二級自動車整備士が塗装状態を診断し、ボディ・ガラス・ホイール・内装のコーティングや磨きを1台ごとにご提案します。無料カウンセリング受付中。岩槻ICから車で約10分。",
  ogImage: "/og-image.png",
  locale: "ja_JP",
} as const;

/* Per-page share images: public/og/<name>.png, generated by
   scripts/gen-og-pages.mjs from lib/og-pages.json. Pages not listed
   there fall back to the site-wide SITE.ogImage. */
const OG_PATHS = new Set(ogPages.map((p) => p.path));

/** Share image for a static page path. */
export function ogImageFor(path: string): string {
  return OG_PATHS.has(path)
    ? `/og/${path.replace(/^\//, "").replace(/\//g, "-")}.png`
    : SITE.ogImage;
}

/* Build a standard Next.js `Metadata` object for a sub-page.
   Centralizes canonical URL, Open Graph, Twitter Card, and
   keyword tags so every page gets the same SEO treatment
   without duplicating boilerplate. */
export function pageMetadata({
  title,
  absoluteTitle,
  description,
  path,
  keywords,
  article,
}: {
  title: string;
  absoluteTitle?: boolean;
  description: string;
  path: string;
  keywords?: readonly string[];
  /** Set for blog/news posts: switches OG type to `article` and uses
      the post's own image + dates. */
  article?: {
    image?: string | null;
    publishedTime: string;
    modifiedTime?: string;
  };
}) {
  const fullTitle = absoluteTitle ? title : `${title} | ${BUSINESS.nameJa}`;
  const images = article?.image
    ? [{ url: article.image, alt: title }]
    : [
        {
          url: ogImageFor(path),
          width: 1200,
          height: 630,
          alt: absoluteTitle ? title : `${title} | ${BUSINESS.nameJa}`,
        },
      ];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: keywords ? [...keywords] : undefined,
    alternates: {
      canonical: path,
    },
    openGraph: {
      locale: SITE.locale,
      url: `${SITE.url}${path}`,
      siteName: BUSINESS.nameJa,
      title: fullTitle,
      description,
      images,
      ...(article
        ? {
            type: "article" as const,
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: [BUSINESS.operator],
          }
        : { type: "website" as const }),
    },
    twitter: {
      card: "summary_large_image" as const,
      title: fullTitle,
      description,
      images: images.map((img) => img.url),
      creator: `@${BUSINESS.xHandle}`,
    },
  };
}

import Services from "@/components/Services";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqJsonLd from "@/components/FaqJsonLd";
import FaqSection from "@/components/FaqSection";
import { SITE, pageMetadata } from "@/lib/constants";
import {
  getBodyCoatings,
  getWashServices,
  getInteriorCoatings,
  getInteriorOptions,
  getGlassCoatings,
  getWheelCoatings,
  getB2BServices,
  getBrands,
  getMenuNotes,
  groupMenuNotes,
} from "@/lib/content";
import { menuFaqs } from "@/lib/faqs";
import PageJsonLd from "@/components/PageJsonLd";
import { SCHEMA_ID, menuCatalog } from "@/lib/schema";

// Always reflect the latest menu edited in the admin panel.
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export const metadata = pageMetadata({
  title: "カーコーティングの料金・施術メニュー",
  description:
    "さいたま市岩槻区のカーコーティング料金表。ボディ・ガラス・ホイール・内装コーティング、車内クリーニングの料金と施工日数の目安を掲載。お車の状態を診断し、最適なプランをご提案します。",
  path: "/menu",
  keywords: [
    "施術メニュー",
    "カーコーティング",
    "コーティング料金",
    "ボディコーティング",
    "内装コーティング",
    "ガラスコーティング",
    "ホイールコーティング",
    "さいたま市",
    "岩槻",
  ],
});

export default async function MenuPage() {
  const [
    bodyCoatings,
    washServices,
    interiorCoatings,
    interiorOptions,
    glassCoatings,
    wheelCoatings,
    b2bServices,
    brands,
    menuNotes,
  ] = await Promise.all([
    getBodyCoatings(),
    getWashServices(),
    getInteriorCoatings(),
    getInteriorOptions(),
    getGlassCoatings(),
    getWheelCoatings(),
    getB2BServices(),
    getBrands(),
    getMenuNotes(),
  ]);

  // Prices / durations in the answers come from the live price table.
  const faqs = menuFaqs(bodyCoatings, washServices);

  return (
    <div className="pt-20">
      <Breadcrumbs
        crumbs={[
          { name: "ホーム", path: "/" },
          { name: "施術メニュー", path: "/menu" },
        ]}
      />
      <Services
        bodyCoatings={bodyCoatings}
        washServices={washServices}
        interiorCoatings={interiorCoatings}
        interiorOptions={interiorOptions}
        glassCoatings={glassCoatings}
        wheelCoatings={wheelCoatings}
        b2bServices={b2bServices}
        brands={brands}
        notes={groupMenuNotes(menuNotes)}
      />
      {/* Prices as Offer/Service, attached to the business by @id. */}
      <PageJsonLd
        data={{
          "@type": SITE.businessType,
          "@id": SCHEMA_ID.business,
          hasOfferCatalog: menuCatalog({
            bodyCoatings,
            interiorCoatings,
            interiorOptions,
            glassCoatings,
            wheelCoatings,
          }),
        }}
      />
      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} heading="施術メニューについてのご質問" />
    </div>
  );
}

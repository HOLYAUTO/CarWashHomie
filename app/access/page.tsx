import Access from "@/components/Access";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqJsonLd from "@/components/FaqJsonLd";
import FaqSection from "@/components/FaqSection";
import { pageMetadata } from "@/lib/constants";
import { ACCESS_FAQS } from "@/lib/faqs";

export const metadata = pageMetadata({
  title: "アクセス・店舗情報 | 岩槻のカーコーティング専門店 車の美容外科",
  absoluteTitle: true,
  description:
    "埼玉県さいたま市岩槻区のカーコーティング専門店「車の美容外科」へのアクセス情報。東北自動車道「岩槻IC」より車で約10分。大型車も対応可能な駐車スペースを完備しています。岩槻周辺で車のコーティングや磨きをお探しの方はお気軽にご来店ください。",
  path: "/access",
  keywords: [
    "アクセス",
    "店舗情報",
    "岩槻",
    "さいたま市",
    "末田",
    "岩槻IC",
    "東北自動車道",
    "駐車場完備",
    "ボディコーティング",
    "コーティング",
  ],
});

export default function AccessPage() {
  return (
    <div className="pt-20">
      <Breadcrumbs
        crumbs={[
          { name: "ホーム", path: "/" },
          { name: "アクセス", path: "/access" },
        ]}
      />
      <Access />
      <FaqJsonLd faqs={ACCESS_FAQS} />
      <FaqSection faqs={ACCESS_FAQS} heading="アクセスについてのご質問" />
    </div>
  );
}

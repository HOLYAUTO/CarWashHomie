import {
  BUSINESS,
  SITE,
  closedDaysLabel,
  hoursLabel,
} from "@/lib/constants";
import { STATIC_ROUTES } from "@/lib/routes";
import { allFaqs } from "@/lib/faqs";
import {
  articlePath,
  getBodyCoatings,
  getBrands,
  getNewsPosts,
  getUsefulArticles,
  getWashServices,
} from "@/lib/content";

/* /llms.txt — a plain-Markdown briefing for LLM answer engines
   (format proposed at llmstxt.org): name, one-line summary, then
   sections of facts and links. Everything is generated from the same
   sources as the pages (BUSINESS, lib/routes, lib/faqs, the CMS), so
   it can never disagree with the site. Facts only — no marketing copy,
   and nothing private (admin URLs, APIs). */

/** Lines of /llms.txt (also the head of /llms-full.txt). */
export async function llmsLines(): Promise<string[]> {
  const [coatings, washes, brands, news, useful] = await Promise.all([
    getBodyCoatings(),
    getWashServices(),
    getBrands(),
    getNewsPosts(),
    getUsefulArticles(),
  ]);

  const lines = [
    `# ${BUSINESS.nameJa}`,
    "",
    `> ${SITE.description}`,
    "",
    "## 基本情報",
    "",
    `- 名称: ${BUSINESS.nameJa}（${BUSINESS.nameEn}）`,
    `- 業種: ${SITE.businessCategory}`,
    `- 所在地: 〒${BUSINESS.postalCode} ${BUSINESS.addressLine}`,
    `- アクセス: ${BUSINESS.accessSummary}`,
    `- 施工場所: ${BUSINESS.visitPolicy}`,
    `- 営業時間: ${hoursLabel}`,
    `- 定休日: ${closedDaysLabel()}`,
    `- 電話: ${BUSINESS.phone}`,
    `- 院長: ${BUSINESS.operator}（${BUSINESS.operatorTitle}）`,
    `- 取扱いブランド: ${brands.map((b) => b.name).join("、")}（Adam's Polishes 埼玉 施工代理店）`,
    `- 適格請求書発行事業者登録番号: ${BUSINESS.registrationNumber}`,
    `- 予約・相談（無料カウンセリング）: ${SITE.url}/reservation`,
    "",
    "## 主要ページ",
    "",
    ...STATIC_ROUTES.map(
      (r) => `- [${r.title}](${SITE.url}${r.path}): ${r.summary}`,
    ),
    "",
    "## よくある質問",
    "",
    ...allFaqs(coatings, washes, brands).flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
  ];

  if (useful.length > 0) {
    lines.push(
      "## お役立ち情報",
      "",
      ...useful
        .slice(0, 30)
        .map((a) => `- [${a.title}](${SITE.url}${articlePath("useful", a)})`),
      "",
    );
  }

  if (news.length > 0) {
    lines.push(
      "## お知らせ（最新10件）",
      "",
      ...news
        .slice(0, 10)
        .map((p) => `- [${p.title}](${SITE.url}${articlePath("news", p)})`),
      "",
    );
  }

  lines.push(
    "## Optional",
    "",
    `- [記事全文（llms-full.txt）](${SITE.url}/llms-full.txt): お役立ち情報・お知らせの本文をすべて収録`,
    `- [Instagram](${BUSINESS.instagramUrl})`,
    `- [X](${BUSINESS.xUrl})`,
    `- [公式LINE](${BUSINESS.lineUrl})`,
    "",
  );

  return lines;
}

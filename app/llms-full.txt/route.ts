import { SITE } from "@/lib/constants";
import { articlePath, getNewsPosts, getUsefulArticles } from "@/lib/content";
import { llmsLines } from "@/lib/llms";
import { formatDate } from "@/lib/format";

/* /llms-full.txt — /llms.txt plus the FULL text of every published
   article (お役立ち情報・お知らせ), so an LLM answer engine can read the
   whole site's content in one fetch. Article Markdown is kept as-is,
   with its headings pushed below the article title (## → ####) and
   collectible-card tokens reduced to their text. */

export const revalidate = 3600;

/** Article Markdown → nested under a "### title" section. */
function articleBody(body: string | null | undefined): string {
  return (body || "")
    .replace(/\r\n?/g, "\n")
    .replace(/\[([^\]\n]+)\]\(card:[A-Za-z0-9_-]+\)/g, "$1")
    .replace(/^#{1,3}(\s+)/gm, (m, sp) => `${"#".repeat(Math.min(6, m.trim().length + 2))}${sp}`)
    .trim();
}

export async function GET() {
  const [head, useful, news] = await Promise.all([
    llmsLines(),
    getUsefulArticles(),
    getNewsPosts(),
  ]);

  const section = (
    title: string,
    posts: Array<{
      id: string;
      slug?: string | null;
      title: string;
      body: string | null;
      published_at: string;
      updated_at?: string | null;
      excerpt?: string | null;
      category?: string | null;
    }>,
    kind: "useful" | "news",
  ) =>
    posts.length === 0
      ? []
      : [
          `## ${title}（全文）`,
          "",
          ...posts.flatMap((p) => [
            `### ${p.title}`,
            "",
            `- URL: ${SITE.url}${articlePath(kind, p)}`,
            `- 公開日: ${formatDate(p.published_at)}`,
            ...(p.updated_at && formatDate(p.updated_at) !== formatDate(p.published_at)
              ? [`- 更新日: ${formatDate(p.updated_at)}`]
              : []),
            ...(p.category ? [`- カテゴリ: ${p.category}`] : []),
            "",
            ...(p.excerpt ? [`> ${p.excerpt.replace(/\s+/g, " ").trim()}`, ""] : []),
            articleBody(p.body),
            "",
          ]),
        ];

  const lines = [
    ...head,
    ...section("お役立ち情報", useful, "useful"),
    ...section("お知らせ", news, "news"),
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

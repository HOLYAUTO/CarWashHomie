import Link from "next/link";
import CardLink from "@/components/collection/CardLink";
import type { Block, Inline } from "@/lib/markdown";

/* Renders parsed article Markdown (lib/markdown.ts) as semantic HTML —
   h2/h3, ul/ol, table, blockquote — so search engines and LLM answer
   engines see the article's structure. No hooks: renders on the server
   for plain posts and inside the ArticleBodyCards client island for
   card-hunt posts.

   `hunt` (optional) wraps chars [start, end) of the n-th plain-text
   segment (document order, see textSegments()) in a card link. */

export type Hunt = { seg: number; start: number; end: number; code: string };

const TONES = {
  dark: {
    heading: "text-cream",
    accent: "border-sunset/60",
    rule: "border-chrome/15",
    th: "bg-sunset/10 text-cream",
    cell: "border-chrome/15",
    link: "text-sunset underline underline-offset-2 hover:text-sunset-300",
    strong: "text-cream",
  },
  light: {
    heading: "text-midnight",
    accent: "border-sunset/60",
    rule: "border-midnight/10",
    th: "bg-sunset/10 text-midnight",
    cell: "border-midnight/10",
    link: "text-sunset underline underline-offset-2 hover:text-sunset-600",
    strong: "text-midnight",
  },
} as const;

/** Plain-text segments in render order — what `hunt.seg` indexes. */
export function textSegments(blocks: Block[]): string[] {
  const out: string[] = [];
  const add = (inl: Inline[]) => inl.forEach((i) => i.t === "text" && out.push(i.v));
  for (const b of blocks) {
    if (b.type === "heading") continue; // never hide cards in headings
    if (b.type === "paragraph" || b.type === "quote") add(b.inline);
    else if (b.type === "list") b.items.forEach(add);
    else if (b.type === "table") {
      b.head.forEach(add);
      b.rows.forEach((r) => r.forEach(add));
    }
  }
  return out;
}

export default function MarkdownBody({
  blocks,
  tone,
  hunt,
}: {
  blocks: Block[];
  tone: keyof typeof TONES;
  hunt?: Hunt | null;
}) {
  const t = TONES[tone];
  let seg = -1; // advances in the same order as textSegments()

  const inline = (items: Inline[], huntable = true) =>
    items.map((it, k) => {
      switch (it.t) {
        case "strong":
          return (
            <strong key={k} className={`font-bold ${t.strong}`}>
              {it.v}
            </strong>
          );
        case "card":
          return (
            <CardLink key={k} code={it.code}>
              {it.v}
            </CardLink>
          );
        case "link":
          return it.href.startsWith("/") ? (
            <Link key={k} href={it.href} className={t.link}>
              {it.v}
            </Link>
          ) : (
            <a key={k} href={it.href} target="_blank" rel="noopener noreferrer" className={t.link}>
              {it.v}
            </a>
          );
        default: {
          if (!huntable) return <span key={k}>{it.v}</span>;
          seg++;
          if (!hunt || hunt.seg !== seg) return <span key={k}>{it.v}</span>;
          return (
            <span key={k}>
              {it.v.slice(0, hunt.start)}
              <CardLink code={hunt.code}>{it.v.slice(hunt.start, hunt.end)}</CardLink>
              {it.v.slice(hunt.end)}
            </span>
          );
        }
      }
    });

  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "heading":
            return b.level === 2 ? (
              <h2
                key={i}
                className={`font-display text-xl md:text-2xl leading-snug mt-10 mb-4 pl-3 border-l-4 first:mt-0 ${t.heading} ${t.accent}`}
              >
                {inline(b.inline, false)}
              </h2>
            ) : (
              <h3 key={i} className={`font-bold text-lg md:text-xl mt-8 mb-3 first:mt-0 ${t.heading}`}>
                {inline(b.inline, false)}
              </h3>
            );
          case "paragraph":
            return (
              <p key={i} className="whitespace-pre-wrap mb-6 last:mb-0">
                {inline(b.inline)}
              </p>
            );
          case "quote":
            return (
              <blockquote
                key={i}
                className={`whitespace-pre-wrap border-l-4 pl-4 my-6 italic opacity-90 ${t.accent}`}
              >
                {inline(b.inline)}
              </blockquote>
            );
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag
                key={i}
                className={`${b.ordered ? "list-decimal" : "list-disc"} pl-6 mb-6 space-y-1 marker:text-sunset`}
              >
                {b.items.map((item, j) => (
                  <li key={j}>{inline(item)}</li>
                ))}
              </Tag>
            );
          }
          case "table":
            return (
              <div key={i} className="overflow-x-auto mb-6">
                <table className={`w-full text-sm border-collapse border ${t.cell}`}>
                  <thead>
                    <tr>
                      {b.head.map((c, j) => (
                        <th key={j} className={`border px-3 py-2 text-left font-bold ${t.cell} ${t.th}`}>
                          {inline(c)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>
                        {r.map((c, k) => (
                          <td key={k} className={`border px-3 py-2 ${t.cell}`}>
                            {inline(c)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "hr":
            return <hr key={i} className={`my-8 ${t.rule}`} />;
        }
      })}
    </>
  );
}

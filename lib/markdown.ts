/* Minimal Markdown for article bodies (お知らせ / お役立ち情報).

   The shop writes posts in a plain textarea, so this supports only what
   an article needs — and nothing that could inject HTML:

     ## 見出し / ### 小見出し      (# is treated as ##: the page h1 is the title)
     - 箇条書き / * 箇条書き      1. 番号付きリスト
     > 引用                         ---  区切り線
     | 表 | の | 行 |               (2行目は |---|---|)
     **太字**   [リンク](https://… または /menu)   [語](card:CODE)

   Anything else is a paragraph; single line breaks inside a paragraph
   are kept (old plain-text posts render exactly as before). Pure
   functions only — used by Server and Client Components alike. */

export type Inline =
  | { t: "text"; v: string }
  | { t: "strong"; v: string }
  | { t: "link"; v: string; href: string }
  | { t: "card"; v: string; code: string };

export type Block =
  | { type: "heading"; level: 2 | 3; inline: Inline[] }
  | { type: "paragraph"; inline: Inline[] }
  | { type: "quote"; inline: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] }
  | { type: "hr" };

/* [text](card:CODE) | [text](https://… or /path) | **bold** */
const INLINE =
  /\[([^\]\n]+)\]\(card:([A-Za-z0-9_-]+)\)|\[([^\]\n]+)\]\(((?:https?:\/\/|\/)[^\s)]*)\)|\*\*([^*\n]+)\*\*/g;

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  INLINE.lastIndex = 0;
  while ((m = INLINE.exec(src)) !== null) {
    if (m.index > last) out.push({ t: "text", v: src.slice(last, m.index) });
    if (m[2]) out.push({ t: "card", v: m[1], code: m[2].toUpperCase() });
    else if (m[4]) out.push({ t: "link", v: m[3], href: m[4] });
    else out.push({ t: "strong", v: m[5] });
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ t: "text", v: src.slice(last) });
  return out;
}

const HEADING = /^(#{1,3})\s+(.+)$/;
const UL = /^\s*[-*]\s+(.*)$/;
const OL = /^\s*\d+[.)]\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;
const HR = /^(-{3,}|\*{3,}|_{3,})$/;
const TABLE_ROW = /^\|.*\|$/;
const TABLE_SEP = /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/;

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => parseInline(c.trim()));

export function parseMarkdown(text: string | null | undefined): Block[] {
  if (!text) return [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];

  const flush = () => {
    if (para.length > 0) {
      blocks.push({ type: "paragraph", inline: parseInline(para.join("\n")) });
      para = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      flush();
      continue;
    }

    const h = trimmed.match(HEADING);
    if (h) {
      flush();
      blocks.push({
        type: "heading",
        level: h[1].length === 3 ? 3 : 2,
        inline: parseInline(h[2].trim()),
      });
      continue;
    }

    if (HR.test(trimmed)) {
      flush();
      blocks.push({ type: "hr" });
      continue;
    }

    if (TABLE_ROW.test(trimmed) && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1].trim())) {
      flush();
      const head = cells(trimmed);
      const rows: Inline[][][] = [];
      i += 2;
      while (i < lines.length && TABLE_ROW.test(lines[i].trim())) {
        rows.push(cells(lines[i]));
        i++;
      }
      i--;
      blocks.push({ type: "table", head, rows });
      continue;
    }

    const ul = line.match(UL);
    const ol = !ul && line.match(OL);
    if (ul || ol) {
      flush();
      const ordered = !ul;
      const re = ordered ? OL : UL;
      const items: Inline[][] = [];
      while (i < lines.length) {
        const m = lines[i].match(re);
        if (!m) break;
        items.push(parseInline(m[1]));
        i++;
      }
      i--;
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const q = trimmed.match(QUOTE);
    if (q) {
      flush();
      const quoted = [q[1]];
      while (i + 1 < lines.length) {
        const next = lines[i + 1].trim().match(QUOTE);
        if (!next) break;
        quoted.push(next[1]);
        i++;
      }
      blocks.push({ type: "quote", inline: parseInline(quoted.join("\n")) });
      continue;
    }

    para.push(line);
  }
  flush();
  return blocks;
}

/** Markdown → plain text (excerpts, meta descriptions). */
export function stripMarkdown(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter((l) => !TABLE_SEP.test(l.trim())) // table separators & rules
    .map((l) =>
      l
        .replace(/^\s*#{1,3}\s+/, "")
        .replace(/^\s*(?:[-*]|\d+[.)])\s+/, "")
        .replace(/^>\s?/, "")
        .replace(/^(-{3,}|\*{3,}|_{3,})$/, "")
        .replace(/^\||\|$/g, "")
        .replace(/\s*\|\s*/g, " / "),
    )
    .join("\n")
    .replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, "$1")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1");
}

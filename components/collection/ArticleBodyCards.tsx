"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import MarkdownBody, { textSegments, type Hunt } from "@/components/MarkdownBody";
import { useCollection } from "@/components/collection/CollectionProvider";
import { pickSpan, weightedPick } from "@/components/collection/HiddenCardText";
import { hasCardToken } from "@/components/collection/renderCardText";
import { parseMarkdown } from "@/lib/markdown";

/* Client island for an article detail page body (お役立ち記事): renders
   the Markdown body and, on the client, may hide ONE random collectible
   card somewhere in its text (different spot per reader / visit).

   - The server render has no card (no hydration mismatch, SEO intact).
   - The spot is chosen across all plain-text runs of the body, weighted
     by length, so long articles hide it anywhere — never in headings.
   - A manual [語](card:CODE) in the body wins: no random card then. */

export default function ArticleBodyCards({
  text,
  tone,
  chance = 0.8,
}: {
  text: string;
  tone: "dark" | "light";
  chance?: number;
}) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  const { loaded, cards, collectedSet } = useCollection();
  const [hunt, setHunt] = useState<Hunt | null>(null);
  const done = useRef(false);

  useEffect(() => {
    if (done.current || !loaded) return;
    done.current = true;
    if (hasCardToken(text)) return;
    const uncollected = cards.filter((c) => !collectedSet.has(c.code));
    if (uncollected.length === 0 || Math.random() > chance) return;

    const segs = textSegments(blocks);
    const total = segs.reduce((n, s) => n + s.length, 0);
    if (total === 0) return;
    let r = Math.random() * total;
    let seg = segs.findIndex((s) => (r -= s.length) <= 0);
    if (seg < 0) seg = segs.length - 1;

    const span = pickSpan(segs[seg]);
    if (!span) return;
    setHunt({ seg, ...span, code: weightedPick(uncollected).code });
  }, [loaded, text, chance, cards, collectedSet, blocks]);

  return <MarkdownBody blocks={blocks} tone={tone} hunt={hunt} />;
}

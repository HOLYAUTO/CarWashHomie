import type { Metadata } from "next";

/* /c/<CARD-CODE> is a redeem link for printed QR codes — one URL per
   card, no content of its own. Kept out of search results with
   noindex (NOT robots.txt: a disallowed URL can't be crawled, so
   Google would never see the noindex and could still list it). The
   inherited canonical ("/") is cleared so it doesn't contradict. */
export const metadata: Metadata = {
  title: "カードゲット",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function RedeemLayout({ children }: { children: React.ReactNode }) {
  return children;
}

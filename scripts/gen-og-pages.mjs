#!/usr/bin/env node
/* Per-page Open Graph images (1200x630) — one PNG per entry in
   lib/og-pages.json, written to public/og/<name>.png. pageMetadata()
   (lib/constants.ts) picks them up from the same JSON, so a page gets
   its own share card as soon as it is listed there and this script
   has been run.

   Run with `node scripts/gen-og-pages.mjs` after editing the JSON.
   Text is rendered by librsvg through fontconfig, so a Japanese font
   must be installed on the machine that runs the script (default:
   IPAGothic — `apt-get install fonts-ipafont-gothic`). Override with
   OG_FONT="Noto Sans CJK JP". Only the rendered PNGs are committed;
   the font itself is never shipped with the site. */

import sharp from "sharp";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const pages = JSON.parse(readFileSync(resolve(root, "lib/og-pages.json"), "utf8"));
const FONT = process.env.OG_FONT || "IPAGothic";

const W = 1200;
const H = 630;
const PAD = 80;
const LOGO = 380;
const TEXT_W = W - PAD - LOGO - 100; // left column width

const MIDNIGHT = "#1a0f08";
const SUNSET = "#FF6B1A";
const SUNSET_LIGHT = "#FFB347";
const CREAM = "#FFF8F0";
const CHROME = "#E8E8EC";

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Visual width in "em": full-width chars count 1, ASCII ~0.55. */
const emWidth = (s) => [...s].reduce((w, c) => w + (c.charCodeAt(0) < 0x2e80 ? 0.55 : 1), 0);

/** Greedy wrap by em width (Japanese has no spaces to break on). */
function wrap(text, maxEm, maxLines) {
  const lines = [];
  let cur = "";
  for (const c of text) {
    if (emWidth(cur + c) > maxEm) {
      lines.push(cur);
      cur = c;
    } else cur += c;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + "…";
  }
  return lines;
}

function svgFor({ title, sub }) {
  const titleSize = Math.max(52, Math.min(84, Math.floor(TEXT_W / emWidth(title))));
  const subSize = 30;
  const subLines = wrap(sub, Math.floor(TEXT_W / subSize), 2);

  const titleY = 300;
  const subY = titleY + 70;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bar" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${SUNSET}"/>
      <stop offset="1" stop-color="${SUNSET_LIGHT}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.5" r="0.6">
      <stop offset="0" stop-color="${SUNSET}" stop-opacity="0.18"/>
      <stop offset="1" stop-color="${SUNSET}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${MIDNIGHT}"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="0" y="0" width="${W}" height="10" fill="url(#bar)"/>
  <rect x="0" y="${H - 10}" width="${W}" height="10" fill="url(#bar)"/>
  <text x="${PAD}" y="170" font-family="${FONT}" font-size="30" fill="${SUNSET}" letter-spacing="4">車の美容外科 Car Wash Homies</text>
  <rect x="${PAD}" y="196" width="90" height="4" fill="${SUNSET}"/>
  <text x="${PAD}" y="${titleY}" font-family="${FONT}" font-size="${titleSize}" font-weight="bold" fill="${CREAM}">${esc(title)}</text>
  ${subLines
    .map(
      (l, i) =>
        `<text x="${PAD}" y="${subY + i * (subSize + 14)}" font-family="${FONT}" font-size="${subSize}" fill="${CHROME}" fill-opacity="0.85">${esc(l)}</text>`,
    )
    .join("\n  ")}
  <text x="${PAD}" y="${H - 64}" font-family="${FONT}" font-size="24" fill="${CHROME}" fill-opacity="0.6">carwashhomies.com ｜ さいたま市岩槻区</text>
</svg>`;
}

/** "/menu" → "menu" (also the file name pageMetadata() expects). */
export const ogName = (path) => path.replace(/^\//, "").replace(/\//g, "-") || "home";

async function main() {
  const logo = await sharp(resolve(root, "public/logo.png"))
    .resize(LOGO, LOGO, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  const outDir = resolve(root, "public/og");
  mkdirSync(outDir, { recursive: true });

  for (const page of pages) {
    const png = await sharp(Buffer.from(svgFor(page)))
      .composite([{ input: logo, top: Math.round((H - LOGO) / 2), left: W - PAD - LOGO + 20 }])
      .png({ compressionLevel: 9, palette: true, quality: 90 })
      .toBuffer();
    const target = resolve(outDir, `${ogName(page.path)}.png`);
    writeFileSync(target, png);
    console.log("  →", target.replace(root + "/", ""), `(${Math.round(png.length / 1024)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

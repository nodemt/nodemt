// Shared drawing kit for the README's SVGs: fonts, themes, animation CSS and the card/chip/section pieces.
// Fonts are subset and embedded per file — <img> SVGs on GitHub cannot load external fonts.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";
import subsetFont from "subset-font";

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(here, "..");

const FONTS = [
  { family: "S", weight: 400, file: "SchibstedGrotesk-Regular.ttf" },
  { family: "S", weight: 600, file: "SchibstedGrotesk-SemiBold.ttf" },
  { family: "P", weight: 400, file: "IBMPlexMono-Regular.ttf" },
];
for (const f of FONTS) {
  f.data = await readFile(join(here, "fonts", f.file));
  f.kit = fontkit.create(f.data);
}

export const THEMES = {
  light: {
    paper: "#f4f8ff", surface: "#ffffff", canvas: "#e2edff", rule: "#bed1ea",
    ink: "#122641", muted: "#4b6280", acc: "#0969da", soft: "#dceaff", action: "#0969da",
    title: "#1f4683", status: "#1a7f37",
  },
  dark: {
    paper: "#091425", surface: "#10223c", canvas: "#102746", rule: "#2c476b",
    ink: "#edf5ff", muted: "#9fb6d5", acc: "#58a6ff", soft: "#173961", action: "#1f6feb",
    title: "#d0e6ff", status: "#3fb950",
  },
};

export const PAD = 60;
export const MONO = 0.6; // Plex Mono advance, in em
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export const n = (v) => +v.toFixed(2);

// Advance width of `text` (in the 600-weight sans unless `font` says otherwise), including SVG
// letter-spacing after every glyph.
export function measure(text, size, spacing = 0, font = 1) {
  const { kit } = FONTS[font];
  return (kit.layout(text).advanceWidth * size) / kit.unitsPerEm + spacing * [...text].length;
}

// Greedy line breaking of `parts` joined by `sep`.
export function wrap(parts, size, maxWidth, sep = " ", font = 0) {
  const lines = [];
  for (const part of parts) {
    const last = lines.at(-1);
    if (last != null && measure(last + sep + part, size, 0, font) <= maxWidth) lines[lines.length - 1] = last + sep + part;
    else lines.push(part);
  }
  return lines;
}

export const BASE_CSS = `
.s{font-family:S,-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
.m{font-family:P,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.up{animation:up .9s cubic-bezier(.2,.8,.2,1) both}
@keyframes up{from{opacity:0;transform:translateY(14px)}}
.draw{stroke-dasharray:1;animation:draw 1.2s cubic-bezier(.65,0,.35,1) both}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.pop{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.3,1.6,.5,1) both}
@keyframes pop{from{opacity:0;transform:scale(0)}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2s ease-out infinite}
@keyframes pulse{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(3.4)}}
.stamp{transform-box:fill-box;transform-origin:center;animation:stamp .35s cubic-bezier(.5,0,.75,0) both}
@keyframes stamp{from{opacity:0;transform:scale(1.8)}}
.loop{opacity:0}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

export const delay = (s) => `style="animation-delay:${n(s)}s"`;

// A closed path rather than <rect>, so pathLength-based draw-in works in every engine.
export const box = (x, y, w, h, attrs = "") => `<path d="M${x} ${y}h${w}v${h}h${-w}Z" pathLength="1" ${attrs}/>`;

// Rounded surfaces shared by cards, writing rows, and diagram panels.
export function plate(t, W, H, fill = t.surface) {
  return `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="23" fill="${fill}" stroke="${t.rule}" stroke-width="2"/>`;
}

export async function svg({ W, H, label, css = "", body }) {
  // Subset every font to the characters this file actually draws.
  const text = body.replace(/<[^>]*>/g, "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&amp;/g, "&");
  const chars = [...new Set(text)].join("");
  const faces = await Promise.all(
    FONTS.map(async (f) => {
      const woff2 = await subsetFont(f.data, chars, { targetFormat: "woff2" });
      return `@font-face{font-family:${f.family};font-weight:${f.weight};src:url(data:font/woff2;base64,${woff2.toString("base64")}) format("woff2")}`;
    }),
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${faces.join("")}${BASE_CSS}${css}</style>
${body}
</svg>
`;
}

// Embed artwork so the SVG works as a standalone GitHub image.
export function card(t, { W = 600, H = 230, meta, title, titleSize = 42, desc, action, art, label }) {
  const P = 30, R = W - P, artH = art ? 146 : 0;
  const metaSize = 16;
  const pillW = Math.ceil(measure(meta, metaSize, 0, 1) + 26);
  const titleY = artH + 106;
  const titleLines = wrap(title.split(" "), titleSize, R - P);
  const descY = titleY + (titleLines.length - 1) * (titleSize + 5) + 34;
  const descLines = desc ? wrap(desc.split(" "), 20, R - P) : [];
  const footerY = H - 30;
  const lastInk = descLines.length ? descY + (descLines.length - 1) * 26 : descY - 34;
  if (lastInk > footerY - 22) throw new Error(`card "${title}" is too tall for H=${H}`);

  const artwork = art ? `
<defs>
  <clipPath id="card"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="22"/></clipPath>
  <radialGradient id="art"><stop stop-color="${t.acc}" stop-opacity=".22"/><stop offset="1" stop-color="${t.acc}" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${artH}" fill="${t.canvas}"/>
  <rect width="${W}" height="${artH}" fill="url(#art)"/>
  <image href="${art}" x="${(W - 242) / 2}" y="18" width="242" height="110"/>
</g>` : "";

  const body = `${plate(t, W, H)}${artwork}
<g class="s">
  <rect x="${P}" y="${artH + 24}" width="${pillW}" height="31" rx="8" fill="${t.soft}"/>
  <text x="${P + 13}" y="${artH + 45}" font-size="${metaSize}" font-weight="600" fill="${t.acc}">${esc(meta)}</text>
  <g font-size="${titleSize}" font-weight="600" letter-spacing="${n(-titleSize * .025)}" fill="${t.ink}">${titleLines.map((line, i) =>
    `<text x="${P}" y="${titleY + i * (titleSize + 5)}">${esc(line)}</text>`).join("")}</g>
  <g font-size="20" fill="${t.muted}">${descLines.map((line, i) =>
    `<text x="${P}" y="${descY + i * 26}">${esc(line)}</text>`).join("")}</g>
  <g font-size="18" font-weight="600" fill="${t.acc}">
    <text x="${P}" y="${footerY}">${esc(action)}</text>
    <text x="${R}" y="${footerY}" text-anchor="end">↗</text>
  </g>
</g>`;
  return svg({ W, H, body, label });
}

export function chip(t, { text, solid, icon = "↗" }) {
  const size = 17, P = 16, H = 48;
  const W = Math.ceil(P * 2 + measure(text, size, 0, 1) + 38);
  const [bg, fg] = solid ? [t.action, "#ffffff"] : [t.surface, t.ink];
  const body = `
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="13" fill="${bg}" stroke="${solid ? bg : t.rule}" stroke-width="2"/>
<rect x="${W - 38}" y="10" width="28" height="28" rx="7" fill="${solid ? "#ffffff" : t.soft}" fill-opacity="${solid ? ".18" : "1"}"/>
<text x="${P}" y="30" class="s" font-size="${size}" font-weight="600" fill="${fg}">${esc(text)}</text>
<text x="${W - 24}" y="30" text-anchor="middle" class="s" font-size="17" fill="${solid ? fg : t.acc}">${esc(icon)}</text>`;
  return svg({ W, H, body, label: text });
}

export async function writeAll(files) {
  for (const [file, out] of files) {
    await mkdir(dirname(join(ROOT, file)), { recursive: true });
    await writeFile(join(ROOT, file), out);
    console.log("wrote", file, `${(out.length / 1024).toFixed(0)} KB`);
  }
}

// <picture> that follows the viewer's colour scheme; `attrs` go on the <img>.
export const picture = (base, alt, attrs = 'width="100%"') =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="${base}-dark.svg"><img alt="${esc(alt)}" src="${base}-light.svg" ${attrs}></picture>`;

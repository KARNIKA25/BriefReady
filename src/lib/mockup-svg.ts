import { z } from "zod";
import { SAMPLE_STYLE_PRESETS, type SampleStylePreset } from "./types";

export const mockupVisualSpecSchema = z.object({
  brandName: z.string().min(1).max(60),
  pageTitle: z.string().min(1).max(80),
  domainPlaceholder: z.string().min(1).max(60),
  navItems: z.array(z.string().min(1).max(24)).min(1).max(5),
  heroHeadline: z.string().min(1).max(90),
  heroSubheadline: z.string().min(1).max(180),
  heroCta: z.string().min(1).max(32),
  heroVisualCaption: z.string().min(1).max(60),
  primarySectionHeading: z.string().min(1).max(70),
  cards: z
    .array(
      z.object({
        title: z.string().min(1).max(40),
        meta: z.string().max(24).nullable(),
        description: z.string().min(1).max(90),
      })
    )
    .min(1)
    .max(6),
  secondarySectionHeading: z.string().max(70).nullable(),
  secondaryItems: z.array(z.string().min(1).max(80)).max(4),
  footerText: z.string().min(1).max(100),
  stylePreset: z.enum(SAMPLE_STYLE_PRESETS),
  isRtl: z.boolean().default(false),
});

export type MockupVisualSpec = z.infer<typeof mockupVisualSpecSchema>;

export const MOCKUP_VISUAL_GEMINI_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    brandName: { type: "string" },
    pageTitle: { type: "string" },
    domainPlaceholder: { type: "string" },
    navItems: { type: "array", items: { type: "string" } },
    heroHeadline: { type: "string" },
    heroSubheadline: { type: "string" },
    heroCta: { type: "string" },
    heroVisualCaption: { type: "string" },
    primarySectionHeading: { type: "string" },
    cards: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          meta: { type: ["string", "null"] },
          description: { type: "string" },
        },
        required: ["title", "meta", "description"],
      },
    },
    secondarySectionHeading: { type: ["string", "null"] },
    secondaryItems: { type: "array", items: { type: "string" } },
    footerText: { type: "string" },
    stylePreset: { type: "string", enum: [...SAMPLE_STYLE_PRESETS] },
    isRtl: { type: "boolean" },
  },
  required: [
    "brandName",
    "pageTitle",
    "domainPlaceholder",
    "navItems",
    "heroHeadline",
    "heroSubheadline",
    "heroCta",
    "heroVisualCaption",
    "primarySectionHeading",
    "cards",
    "secondarySectionHeading",
    "secondaryItems",
    "footerText",
    "stylePreset",
    "isRtl",
  ],
};

const PALETTES: Record<
  SampleStylePreset,
  {
    bg: string;
    card: string;
    accent: string;
    accentSoft: string;
    ink: string;
    muted: string;
    border: string;
    footer: string;
  }
> = {
  editorial_warm: {
    bg: "#F8F6F1",
    card: "#FFFFFF",
    accent: "#1F4B3B",
    accentSoft: "#E6EFEA",
    ink: "#1A1916",
    muted: "#5B554C",
    border: "#DDD7CC",
    footer: "#1E1D1A",
  },
  artisan_earthy: {
    bg: "#F6EFE7",
    card: "#FFFDF9",
    accent: "#7C3F28",
    accentSoft: "#F1E1D8",
    ink: "#261B15",
    muted: "#6B564B",
    border: "#DFD2C5",
    footer: "#2A1F1A",
  },
  modern_minimal: {
    bg: "#F8FAFC",
    card: "#FFFFFF",
    accent: "#0F172A",
    accentSoft: "#E2E8F0",
    ink: "#0F172A",
    muted: "#475569",
    border: "#CBD5E1",
    footer: "#0F172A",
  },
  crisp_studio: {
    bg: "#F3F6FB",
    card: "#FFFFFF",
    accent: "#1D4ED8",
    accentSoft: "#DBEAFE",
    ink: "#111827",
    muted: "#4B5563",
    border: "#CBD5E1",
    footer: "#111827",
  },
};

export function escapeXml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

/**
 * Deterministically builds a crisp browser-framed SVG layout mockup from a
 * validated JSON spec. Zero raw HTML/SVG from the model is ever interpolated;
 * all text nodes are XML-escaped.
 */
export function renderMockupSvg(
  spec: MockupVisualSpec,
  viewport: "desktop" | "mobile" = "desktop"
): string {
  const p = PALETTES[spec.stylePreset];
  const isMobile = viewport === "mobile";
  const width = isMobile ? 420 : 1200;
  const height = isMobile ? 860 : 880;
  const pad = isMobile ? 20 : 56;
  const align = spec.isRtl ? "end" : "start";
  const font = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

  const chromeH = 44;
  const headerH = 60;
  const xText = (leftX: number, rightEdge: number) =>
    spec.isRtl ? rightEdge : leftX;

  const heroY = chromeH + headerH + (isMobile ? 24 : 36);
  const heroHeadlineLines = wrapLines(
    spec.heroHeadline,
    isMobile ? 22 : 28,
    2
  );
  const heroSubLines = wrapLines(spec.heroSubheadline, isMobile ? 36 : 46, 3);

  const cards = spec.cards.slice(0, isMobile ? 2 : 3);
  const secY = isMobile ? 430 : 420;
  const cardGap = isMobile ? 14 : 24;
  const cardW = isMobile
    ? width - pad * 2
    : Math.floor((width - pad * 2 - cardGap * 2) / 3);
  const cardH = isMobile ? 132 : 210;

  const sec2Y = isMobile ? secY + 340 : 690;
  const footerY = height - 64;

  const navSvg = isMobile
    ? `<rect x="${spec.isRtl ? pad : width - pad - 34}" y="${chromeH + 18}" width="34" height="24" rx="5" fill="${p.accentSoft}" stroke="${p.border}"/>
       <line x1="${(spec.isRtl ? pad : width - pad - 34) + 8}" y1="${chromeH + 26}" x2="${(spec.isRtl ? pad : width - pad - 34) + 26}" y2="${chromeH + 26}" stroke="${p.ink}" stroke-width="2"/>
       <line x1="${(spec.isRtl ? pad : width - pad - 34) + 8}" y1="${chromeH + 34}" x2="${(spec.isRtl ? pad : width - pad - 34) + 26}" y2="${chromeH + 34}" stroke="${p.ink}" stroke-width="2"/>`
    : spec.navItems
        .slice(0, 5)
        .map((item, idx) => {
          const offset = idx * 108;
          const nx = spec.isRtl
            ? pad + offset + 50
            : width - pad - (spec.navItems.length - idx) * 108 + 54;
          return `<text x="${nx}" y="${chromeH + 35}" text-anchor="middle" font-family="${font}" font-size="13" font-weight="600" fill="${p.muted}">${escapeXml(item)}</text>`;
        })
        .join("\n");

  const cardsSvg = cards
    .map((card, idx) => {
      const cx = isMobile ? pad : pad + idx * (cardW + cardGap);
      const cy = isMobile ? secY + 36 + idx * (cardH + cardGap) : secY + 42;
      const descLines = wrapLines(card.description, isMobile ? 42 : 34, 2);
      const tx = xText(cx + 16, cx + cardW - 16);
      const imageH = isMobile ? 0 : 88;

      return `<g>
        <rect x="${cx}" y="${cy}" width="${cardW}" height="${cardH}" rx="12" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>
        ${
          imageH > 0
            ? `<rect x="${cx + 12}" y="${cy + 12}" width="${cardW - 24}" height="${imageH}" rx="8" fill="${p.accentSoft}"/>
               <circle cx="${cx + cardW / 2 - 12}" cy="${cy + 46}" r="10" fill="${p.accent}" opacity="0.22"/>
               <path d="M${cx + cardW / 2 - 42} ${cy + 84} L${cx + cardW / 2 - 10} ${cy + 58} L${cx + cardW / 2 + 12} ${cy + 74} L${cx + cardW / 2 + 30} ${cy + 60} L${cx + cardW / 2 + 52} ${cy + 84} Z" fill="${p.accent}" opacity="0.25"/>`
            : ""
        }
        <text x="${tx}" y="${cy + imageH + 34}" text-anchor="${align}" font-family="${font}" font-size="16" font-weight="700" fill="${p.ink}">${escapeXml(card.title)}</text>
        ${
          card.meta
            ? `<text x="${spec.isRtl ? cx + 16 : cx + cardW - 16}" y="${cy + imageH + 34}" text-anchor="${spec.isRtl ? "start" : "end"}" font-family="${font}" font-size="13" font-weight="700" fill="${p.accent}">${escapeXml(card.meta)}</text>`
            : ""
        }
        ${descLines
          .map(
            (line, lIdx) =>
              `<text x="${tx}" y="${cy + imageH + 60 + lIdx * 20}" text-anchor="${align}" font-family="${font}" font-size="13" fill="${p.muted}">${escapeXml(line)}</text>`
          )
          .join("\n")}
      </g>`;
    })
    .join("\n");

  const sec2Svg =
    !isMobile && spec.secondarySectionHeading
      ? `<g>
          <rect x="${pad}" y="${sec2Y}" width="${width - pad * 2}" height="100" rx="12" fill="${p.accentSoft}" stroke="${p.border}"/>
          <text x="${xText(pad + 24, width - pad - 24)}" y="${sec2Y + 34}" text-anchor="${align}" font-family="${font}" font-size="18" font-weight="700" fill="${p.ink}">${escapeXml(spec.secondarySectionHeading)}</text>
          ${spec.secondaryItems
            .slice(0, 3)
            .map((item, idx) => {
              const bx = pad + 24 + idx * 340;
              return `<text x="${bx}" y="${sec2Y + 68}" font-family="${font}" font-size="13" fill="${p.muted}">• ${escapeXml(item)}</text>`;
            })
            .join("\n")}
        </g>`
      : "";

  const heroBoxX = isMobile ? pad : width - pad - 440;
  const heroBoxY = isMobile ? heroY + 195 : heroY;
  const heroBoxW = isMobile ? width - pad * 2 : 440;
  const heroBoxH = isMobile ? 105 : 240;
  const heroTextX = xText(pad, isMobile ? width - pad : width - pad - 480);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(spec.brandName)} layout mockup">
  <rect width="${width}" height="${height}" rx="14" fill="${p.bg}" stroke="${p.border}" stroke-width="2"/>
  <rect width="${width}" height="${chromeH}" rx="14" fill="#EAE8E2"/>
  <rect y="${chromeH - 14}" width="${width}" height="14" fill="#EAE8E2"/>
  <circle cx="22" cy="22" r="5" fill="#E11D48" opacity="0.7"/>
  <circle cx="38" cy="22" r="5" fill="#D97706" opacity="0.7"/>
  <circle cx="54" cy="22" r="5" fill="#16A34A" opacity="0.7"/>
  <rect x="${isMobile ? 76 : 140}" y="10" width="${isMobile ? width - 96 : width - 280}" height="24" rx="12" fill="#FFFFFF" stroke="#D1CFC8"/>
  <text x="${width / 2}" y="27" text-anchor="middle" font-family="${font}" font-size="12" fill="#57534E">${escapeXml(spec.domainPlaceholder)}</text>

  <rect y="${chromeH}" width="${width}" height="${headerH}" fill="${p.card}"/>
  <line x1="0" y1="${chromeH + headerH}" x2="${width}" y2="${chromeH + headerH}" stroke="${p.border}"/>
  <text x="${xText(pad, width - pad)}" y="${chromeH + 37}" text-anchor="${align}" font-family="${font}" font-size="${isMobile ? 17 : 20}" font-weight="800" fill="${p.ink}">${escapeXml(spec.brandName)}</text>
  ${navSvg}

  <g>
    ${heroHeadlineLines
      .map(
        (line, idx) =>
          `<text x="${heroTextX}" y="${heroY + 34 + idx * (isMobile ? 30 : 44)}" text-anchor="${align}" font-family="${font}" font-size="${isMobile ? 24 : 36}" font-weight="800" fill="${p.ink}">${escapeXml(line)}</text>`
      )
      .join("\n")}
    ${heroSubLines
      .map(
        (line, idx) =>
          `<text x="${heroTextX}" y="${heroY + (isMobile ? 86 : 118) + idx * 23}" text-anchor="${align}" font-family="${font}" font-size="${isMobile ? 13 : 16}" fill="${p.muted}">${escapeXml(line)}</text>`
      )
      .join("\n")}
    <rect x="${spec.isRtl ? heroTextX - 168 : heroTextX}" y="${heroY + (isMobile ? 148 : 196)}" width="168" height="38" rx="8" fill="${p.accent}"/>
    <text x="${(spec.isRtl ? heroTextX - 168 : heroTextX) + 84}" y="${heroY + (isMobile ? 172 : 220)}" text-anchor="middle" font-family="${font}" font-size="13" font-weight="700" fill="#FFFFFF">${escapeXml(spec.heroCta)}</text>

    <rect x="${heroBoxX}" y="${heroBoxY}" width="${heroBoxW}" height="${heroBoxH}" rx="16" fill="${p.accentSoft}" stroke="${p.border}" stroke-dasharray="6 4"/>
    <circle cx="${heroBoxX + heroBoxW * 0.38}" cy="${heroBoxY + heroBoxH * 0.38}" r="${isMobile ? 14 : 26}" fill="${p.accent}" opacity="0.22"/>
    <path d="M${heroBoxX + 36} ${heroBoxY + heroBoxH - 26} L${heroBoxX + heroBoxW * 0.36} ${heroBoxY + heroBoxH * 0.45} L${heroBoxX + heroBoxW * 0.56} ${heroBoxY + heroBoxH * 0.68} L${heroBoxX + heroBoxW * 0.72} ${heroBoxY + heroBoxH * 0.5} L${heroBoxX + heroBoxW - 36} ${heroBoxY + heroBoxH - 26} Z" fill="${p.accent}" opacity="0.24"/>
    <text x="${heroBoxX + heroBoxW / 2}" y="${heroBoxY + heroBoxH - 12}" text-anchor="middle" font-family="${font}" font-size="11" font-weight="600" fill="${p.muted}">${escapeXml(spec.heroVisualCaption)}</text>
  </g>

  <text x="${xText(pad, width - pad)}" y="${secY + 18}" text-anchor="${align}" font-family="${font}" font-size="${isMobile ? 17 : 22}" font-weight="700" fill="${p.ink}">${escapeXml(spec.primarySectionHeading)}</text>
  ${cardsSvg}
  ${sec2Svg}

  <rect y="${footerY}" width="${width}" height="64" rx="0" fill="${p.footer}"/>
  <text x="${xText(pad, width - pad)}" y="${footerY + 37}" text-anchor="${align}" font-family="${font}" font-size="13" fill="#E7E5E4">${escapeXml(spec.footerText)}</text>
  <text x="${spec.isRtl ? pad : width - pad}" y="${footerY + 37}" text-anchor="${spec.isRtl ? "start" : "end"}" font-family="${font}" font-size="11" fill="#A8A29E">Draft sample mockup — illustrative only</text>
</svg>`;
}

import { describe, expect, it } from "vitest";
import { escapeXml, renderMockupSvg, type MockupVisualSpec } from "./mockup-svg";

const baseSpec: MockupVisualSpec = {
  brandName: 'Kiln & <Table>',
  pageTitle: "Home",
  domainPlaceholder: "kiln-and-table.example",
  navItems: ["Home", "Shop", "Workshops", "Contact"],
  heroHeadline: "Handcrafted stoneware for everyday tables",
  heroSubheadline: "Explore mugs, bowls, plates, and seasonal studio workshops.",
  heroCta: "Browse catalog",
  heroVisualCaption: "Hero photo placeholder",
  primarySectionHeading: "Featured pieces",
  cards: [
    { title: "Stoneware Mug", meta: "TBD", description: "Wheel-thrown daily mug." },
    { title: "Serving Bowl", meta: "TBD", description: "Wide matte-glaze bowl." },
    { title: "Dinner Plate", meta: "TBD", description: "Speckled clay dinner plate." },
  ],
  secondarySectionHeading: "Studio workshops",
  secondaryItems: ["Weekend wheel throwing", "Glazing intro session"],
  footerText: "Bristol, UK · Contact & hours TBD",
  stylePreset: "artisan_earthy",
  isRtl: false,
};

describe("mockup-svg", () => {
  it("strictly escapes XML/script injection payloads", () => {
    expect(escapeXml(`<script>alert("x&y")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&amp;y&quot;)&lt;/script&gt;"
    );

    const svg = renderMockupSvg({
      ...baseSpec,
      brandName: `<script>alert(1)</script>`,
      heroHeadline: `<img src=x onerror=alert(1)>`,
    });
    expect(svg).not.toContain("<script>");
    expect(svg).not.toContain("<img ");
    expect(svg).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("renders distinct desktop and mobile dimensions", () => {
    const desktop = renderMockupSvg(baseSpec, "desktop");
    const mobile = renderMockupSvg(baseSpec, "mobile");
    expect(desktop).toContain('width="1200" height="880"');
    expect(mobile).toContain('width="420" height="860"');
  });

  it("supports RTL text alignment for right-to-left languages", () => {
    const rtlSvg = renderMockupSvg({ ...baseSpec, isRtl: true }, "desktop");
    expect(rtlSvg).toContain('text-anchor="end"');
  });
});

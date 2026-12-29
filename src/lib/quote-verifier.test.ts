import { describe, expect, it } from "vitest";
import {
  verifyItemAgainstSources,
  verifyItemsAgainstSources,
  verifyQuote,
} from "./quote-verifier";
import type { BriefItem, SourceDocument } from "./types";

const sampleSource =
  "Hi team, we’re looking to build a “modern,”\n\n\tsimple   website by 15 May — budget is capped at £9,500.";

function makeSource(overrides: Partial<SourceDocument> = {}): SourceDocument {
  return {
    id: "request",
    label: "Original request",
    kind: "request",
    text: sampleSource,
    createdAt: "2026-12-29T00:00:00.000Z",
    ...overrides,
  };
}

function makeItem(overrides: Partial<BriefItem> = {}): BriefItem {
  return {
    id: "item-1",
    category: "deadline",
    title: "Target launch",
    value: "15 May",
    status: "confirmed",
    quote: "by 15 May",
    sourceId: "request",
    sourceLabel: "Original request",
    note: null,
    quoteVerification: {
      status: "not_applicable",
      startIndex: null,
      endIndex: null,
      matchedText: null,
      reason: null,
    },
    manuallyEdited: false,
    checklistDone: false,
    ...overrides,
  };
}

describe("verifyQuote", () => {
  it("matches an exact verbatim quote and returns accurate character span", () => {
    const result = verifyQuote("budget is capped at £9,500.", sampleSource);
    expect(result.status).toBe("verified");
    expect(result.matchedText).toBe("budget is capped at £9,500.");
    expect(sampleSource.slice(result.startIndex!, result.endIndex!)).toBe(
      "budget is capped at £9,500."
    );
  });

  it("ignores differences in case only", () => {
    const result = verifyQuote("BUDGET IS CAPPED AT £9,500.", sampleSource);
    expect(result.status).toBe("verified");
    expect(result.matchedText).toBe("budget is capped at £9,500.");
  });

  it("ignores differences in whitespace (spaces, tabs, newlines, nbsp, outer trim)", () => {
    const result = verifyQuote(
      "  \u00A0“modern,” simple website\nby   15 May  ",
      sampleSource
    );
    expect(result.status).toBe("verified");
    expect(result.matchedText).toBe("“modern,”\n\n\tsimple   website by 15 May");
  });

  it("ignores differences in single and double quote-mark styles", () => {
    const result = verifyQuote(
      'we\'re looking to build a "modern," simple website',
      sampleSource
    );
    expect(result.status).toBe("verified");
    expect(result.matchedText).toBe(
      "we’re looking to build a “modern,”\n\n\tsimple   website"
    );
  });

  it("normalizes typographic low/high quote variants", () => {
    const src = "Client wrote: ‚quick launch‘ and „clean UI‟.";
    const result = verifyQuote("Client wrote: 'quick launch' and \"clean UI\".", src);
    expect(result.status).toBe("verified");
    expect(result.matchedText).toBe(src);
  });

  it("rejects punctuation differences (commas, periods, dashes, currency)", () => {
    expect(
      verifyQuote("budget is capped at £9500.", sampleSource).status
    ).toBe("failed");
    expect(
      verifyQuote("budget is capped at $9,500.", sampleSource).status
    ).toBe("failed");
    expect(
      verifyQuote("by 15 May - budget is capped", sampleSource).status
    ).toBe("failed");
  });

  it("rejects paraphrasing, omitted words, and ellipses", () => {
    expect(verifyQuote("budget limit of £9,500", sampleSource).status).toBe(
      "failed"
    );
    expect(verifyQuote("build a ... website by 15 May", sampleSource).status).toBe(
      "failed"
    );
    expect(verifyQuote("simple modern website", sampleSource).status).toBe(
      "failed"
    );
  });

  it("rejects null, empty, or whitespace-only quotes", () => {
    expect(verifyQuote(null, sampleSource).status).toBe("failed");
    expect(verifyQuote("", sampleSource).status).toBe("failed");
    expect(verifyQuote("   \n\t  ", sampleSource).status).toBe("failed");
  });

  it("handles Unicode case expansion without drifting subsequent character indices", () => {
    const src = "İSTANBUL studio launch";
    const afterExpansion = verifyQuote("studio launch", src);
    expect(afterExpansion.status).toBe("verified");
    expect(afterExpansion.matchedText).toBe("studio launch");
    expect(src.slice(afterExpansion.startIndex!, afterExpansion.endIndex!)).toBe(
      "studio launch"
    );

    const exactExpanded = verifyQuote("İSTANBUL studio", src);
    expect(exactExpanded.status).toBe("verified");
    expect(exactExpanded.matchedText).toBe("İSTANBUL studio");
  });
});

describe("verifyItemAgainstSources", () => {
  it("keeps confirmed item confirmed when quote is verified", () => {
    const item = makeItem({ status: "confirmed", quote: "by 15 May" });
    const out = verifyItemAgainstSources(item, [makeSource()]);
    expect(out.status).toBe("confirmed");
    expect(out.quoteVerification.status).toBe("verified");
    expect(out.quoteVerification.matchedText).toBe("by 15 May");
  });

  it("downgrades confirmed item to unclear and flags it when quote fails", () => {
    const item = makeItem({
      status: "confirmed",
      quote: "launch is guaranteed by May 15",
    });
    const out = verifyItemAgainstSources(item, [makeSource()]);
    expect(out.status).toBe("unclear");
    expect(out.quoteVerification.status).toBe("failed");
    expect(out.quoteVerification.reason).toBeTruthy();
    expect(out.quote).toBe("launch is guaranteed by May 15");
  });

  it("keeps unclear item unclear and flags it when quote fails", () => {
    const item = makeItem({
      status: "unclear",
      quote: "totally hallucinated quote",
    });
    const out = verifyItemAgainstSources(item, [makeSource()]);
    expect(out.status).toBe("unclear");
    expect(out.quoteVerification.status).toBe("failed");
  });

  it("clears quote and marks not_applicable for missing items", () => {
    const item = makeItem({
      status: "missing",
      quote: "should be stripped",
      sourceId: "request",
    });
    const out = verifyItemAgainstSources(item, [makeSource()]);
    expect(out.status).toBe("missing");
    expect(out.quote).toBeNull();
    expect(out.sourceId).toBeNull();
    expect(out.quoteVerification.status).toBe("not_applicable");
  });

  it("downgrades confirmed item when referenced source does not exist", () => {
    const item = makeItem({
      status: "confirmed",
      sourceId: "reply-99",
      quote: "by 15 May",
    });
    const out = verifyItemAgainstSources(item, [makeSource()]);
    expect(out.status).toBe("unclear");
    expect(out.quoteVerification.status).toBe("failed");
    expect(out.quoteVerification.reason).toContain("reply-99");
  });

  it("verifies multiple items against their respective source documents", () => {
    const sources = [
      makeSource({ id: "request", label: "Original request", text: "Need a homepage." }),
      makeSource({ id: "reply-1", label: "Client reply #1", kind: "reply", text: "Launch on June 10." }),
    ];
    const items = [
      makeItem({ id: "a", sourceId: "request", quote: "need a homepage." }),
      makeItem({ id: "b", sourceId: "reply-1", quote: "launch on june 10." }),
      makeItem({ id: "c", sourceId: "reply-1", quote: "launch on june 12." }),
    ];
    const verified = verifyItemsAgainstSources(items, sources);
    expect(verified[0]?.status).toBe("confirmed");
    expect(verified[1]?.status).toBe("confirmed");
    expect(verified[2]?.status).toBe("unclear");
    expect(verified[2]?.quoteVerification.status).toBe("failed");
  });

  it("verifies verbatim quotes across multilingual scripts (Spanish, Hindi, Tamil, Japanese, Arabic, Cyrillic)", () => {
    const cases = [
      {
        src: "Necesitamos un sitio moderno con página de precios antes del 15 de mayo.",
        quote: "página de precios antes del 15 de mayo.",
      },
      {
        src: "हमें १५ मई तक एक सरल वेबसाइट चाहिए जिसमें होम और संपर्क पेज हों।",
        quote: "होम और संपर्क पेज हों।",
      },
      {
        src: "மே 15க்குள் எளிய இணையதளம் வேண்டும்.",
        quote: "எளிய இணையதளம் வேண்டும்.",
      },
      {
        src: "5月15日までに、トップページと料金ページを含むサイトを公開したいです。",
        quote: "トップページと料金ページを含むサイト",
      },
      {
        src: "نحتاج إلى موقع إلكتروني حديث يتضمن صفحة رئيسية وصفحة تواصل قبل 15 مايو.",
        quote: "صفحة رئيسية وصفحة تواصل",
      },
      {
        src: "Нам нужен простой сайт с каталогом товаров до 15 мая.",
        quote: "простой сайт с каталогом товаров",
      },
    ];

    for (const c of cases) {
      const result = verifyQuote(c.quote, c.src);
      expect(result.status).toBe("verified");
      expect(result.matchedText).toBe(c.quote);
    }
  });
});

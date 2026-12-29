import { describe, expect, it } from "vitest";
import {
  applySectionKeep,
  applySectionRemove,
  applySectionRestore,
  buildVerifiedPreview,
  computeBriefFingerprint,
  hasEnoughInfoForPreview,
  syncPreviewWithBriefItems,
} from "./preview-sync";
import type { BriefItem, BriefSession, SourceDocument } from "./types";

const source: SourceDocument = {
  id: "request",
  label: "Original request",
  kind: "request",
  text: "We need a Home page with a hero intro and a Shop catalog page showing 24 stoneware items.",
  createdAt: "2026-12-29T00:00:00.000Z",
};

function makeSession(items: BriefItem[]): BriefSession {
  return {
    version: 1,
    createdAt: source.createdAt,
    updatedAt: source.createdAt,
    modelUsed: "gemini-helium",
    inputAssessment: {
      kind: "project_request",
      isWebsiteProject: true,
      message: "Website request.",
    },
    sources: [source],
    items,
    questions: [],
    brief: {
      sections: {
        projectOverview: "Studio site",
        deliverables: "To be confirmed",
        pages: "To be confirmed",
        features: "To be confirmed",
        content: "To be confirmed",
        constraints: "To be confirmed",
        deadline: "To be confirmed",
        responsibilities: "To be confirmed",
        definitionOfDone: "To be confirmed",
      },
      manuallyEditedKeys: [],
    },
    pendingChanges: [],
    preview: null,
    contradictions: [],
    sampleOutput: null,
    mockupImage: null,
  };
}

describe("preview-sync", () => {
  it("computes a stable fingerprint that changes when brief items change", () => {
    const s = makeSession([]);
    const fp1 = computeBriefFingerprint(s.items, s.brief, true);
    const fp2 = computeBriefFingerprint(s.items, s.brief, true);
    expect(fp1).toBe(fp2);

    const fp3 = computeBriefFingerprint(
      [
        {
          id: "i1",
          category: "pages",
          title: "Home",
          value: "Hero intro",
          status: "confirmed",
          quote: "hero intro",
          sourceId: "request",
          sourceLabel: "Original request",
          note: null,
          quoteVerification: {
            status: "verified",
            startIndex: 27,
            endIndex: 37,
            matchedText: "hero intro",
            reason: null,
          },
          manuallyEdited: false,
          checklistDone: false,
        },
      ],
      s.brief,
      true
    );
    expect(fp3).not.toBe(fp1);
  });

  it("downgrades confirmed sections with failed quotes and strips invented fields on unconfirmed sections", () => {
    const preview = buildVerifiedPreview({
      sources: [source],
      briefFingerprint: "bf-1",
      response: {
        canPreview: true,
        reasonIfNoPreview: null,
        pages: [
          {
            id: "home",
            name: "Home",
            route: "/",
            sections: [
              {
                id: "hero",
                type: "hero",
                label: "Hero intro",
                status: "confirmed",
                quote: "hero intro",
                sourceId: "request",
                relatedItemIds: ["i1"],
                fields: [
                  {
                    label: "Intro",
                    isConfirmed: true,
                    confirmedText: "Hero intro",
                  },
                  {
                    label: "Headline copy",
                    isConfirmed: false,
                    confirmedText: "Should be cleared",
                  },
                ],
              },
              {
                id: "bad-pricing",
                type: "pricing",
                label: "Pricing tiers",
                status: "confirmed",
                quote: "three pricing plans starting at $99",
                sourceId: "request",
                relatedItemIds: [],
                fields: [
                  {
                    label: "Tier 1",
                    isConfirmed: true,
                    confirmedText: "$99/mo",
                  },
                ],
              },
              {
                id: "suggested-faq",
                type: "faq",
                label: "FAQ section",
                status: "suggested",
                quote: null,
                sourceId: null,
                relatedItemIds: [],
                fields: [
                  {
                    label: "Question 1",
                    isConfirmed: true,
                    confirmedText: "Invented FAQ",
                  },
                ],
              },
            ],
          },
        ],
      },
    });

    const sections = preview.pages[0]!.sections;
    expect(sections[0]?.status).toBe("confirmed");
    expect(sections[0]?.quoteVerification.status).toBe("verified");
    expect(sections[0]?.fields[0]?.confirmedText).toBe("Hero intro");
    expect(sections[0]?.fields[1]?.confirmedText).toBeNull();

    // Failed quote MUST downgrade section to unclear & strip confirmed text
    expect(sections[1]?.status).toBe("unclear");
    expect(sections[1]?.quoteVerification.status).toBe("failed");
    expect(sections[1]?.fields[0]?.isConfirmed).toBe(false);
    expect(sections[1]?.fields[0]?.confirmedText).toBeNull();

    // Suggested section MUST NOT show confirmed text
    expect(sections[2]?.status).toBe("suggested");
    expect(sections[2]?.fields[0]?.isConfirmed).toBe(false);
    expect(sections[2]?.fields[0]?.confirmedText).toBeNull();
  });

  it("Keep adds a client question without marking a suggested section Confirmed or duplicating questions", () => {
    const preview = buildVerifiedPreview({
      sources: [source],
      briefFingerprint: "bf-1",
      response: {
        canPreview: true,
        reasonIfNoPreview: null,
        pages: [
          {
            id: "home",
            name: "Home",
            route: "/",
            sections: [
              {
                id: "faq",
                type: "faq",
                label: "FAQ accordion",
                status: "suggested",
                quote: null,
                sourceId: null,
                relatedItemIds: [],
                fields: [
                  { label: "FAQ items", isConfirmed: false, confirmedText: null },
                ],
              },
            ],
          },
        ],
      },
    });

    let session: BriefSession = { ...makeSession([]), preview };
    session = applySectionKeep(session, "home", "faq");
    const keptSection = session.preview?.pages[0]?.sections[0];
    expect(keptSection?.status).toBe("suggested");
    expect(keptSection?.userDecision).toBe("kept");
    expect(session.questions).toHaveLength(1);
    expect(session.questions[0]?.question).toContain("FAQ accordion");

    // Calling Keep again does not duplicate the question
    session = applySectionKeep(session, "home", "faq");
    expect(session.questions).toHaveLength(1);
  });

  it("supports removing and restoring suggested sections", () => {
    const preview = buildVerifiedPreview({
      sources: [source],
      briefFingerprint: "bf-1",
      response: {
        canPreview: true,
        reasonIfNoPreview: null,
        pages: [
          {
            id: "home",
            name: "Home",
            route: "/",
            sections: [
              {
                id: "cta",
                type: "cta",
                label: "CTA banner",
                status: "suggested",
                quote: null,
                sourceId: null,
                relatedItemIds: [],
                fields: [],
              },
            ],
          },
        ],
      },
    });

    let session: BriefSession = { ...makeSession([]), preview };
    session = applySectionRemove(session, "home", "cta");
    expect(session.preview?.pages[0]?.sections[0]?.userDecision).toBe("removed");

    session = applySectionRestore(session, "home", "cta");
    expect(session.preview?.pages[0]?.sections[0]?.userDecision).toBe("none");
  });

  it("downgrades confirmed preview section when linked brief item is no longer confirmed", () => {
    const preview = buildVerifiedPreview({
      sources: [source],
      briefFingerprint: "bf-1",
      response: {
        canPreview: true,
        reasonIfNoPreview: null,
        pages: [
          {
            id: "shop",
            name: "Shop",
            route: "/shop",
            sections: [
              {
                id: "grid",
                type: "product_grid",
                label: "Product grid",
                status: "confirmed",
                quote: "24 stoneware items",
                sourceId: "request",
                relatedItemIds: ["item-shop"],
                fields: [
                  {
                    label: "Count",
                    isConfirmed: true,
                    confirmedText: "24 stoneware items",
                  },
                ],
              },
            ],
          },
        ],
      },
    });

    const synced = syncPreviewWithBriefItems(preview, [
      {
        id: "item-shop",
        category: "pages",
        title: "Shop catalog",
        value: "24 stoneware items",
        status: "unclear",
        quote: "24 stoneware items",
        sourceId: "request",
        sourceLabel: "Original request",
        note: null,
        quoteVerification: {
          status: "verified",
          startIndex: 70,
          endIndex: 88,
          matchedText: "24 stoneware items",
          reason: null,
        },
        manuallyEdited: true,
        checklistDone: false,
      },
    ]);

    const sec = synced?.pages[0]?.sections[0];
    expect(sec?.status).toBe("unclear");
    expect(sec?.fields[0]?.confirmedText).toBeNull();
  });

  it("explains why no preview is shown for non-website requests or sparse briefs", () => {
    expect(hasEnoughInfoForPreview(false, []).ok).toBe(false);
    expect(hasEnoughInfoForPreview(false, []).reason).toContain("not appear to be for a website");
    expect(hasEnoughInfoForPreview(true, []).ok).toBe(false);
    expect(hasEnoughInfoForPreview(true, []).reason).toContain("too little");
  });
});

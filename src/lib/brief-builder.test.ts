import { describe, expect, it } from "vitest";
import {
  formatBriefAsMarkdown,
  formatCategoryBriefText,
  formatQuestionsAsText,
  syncBriefSectionsPreservingManual,
} from "./brief-builder";
import type { BriefDraft, BriefItem, ClientQuestion } from "./types";

function makeItem(overrides: Partial<BriefItem>): BriefItem {
  return {
    id: "item-1",
    category: "deliverables",
    title: "Homepage design",
    value: "Responsive Figma mockup",
    status: "confirmed",
    quote: "Responsive Figma mockup",
    sourceId: "request",
    sourceLabel: "Original request",
    note: null,
    quoteVerification: {
      status: "verified",
      startIndex: 0,
      endIndex: 23,
      matchedText: "Responsive Figma mockup",
      reason: null,
    },
    manuallyEdited: false,
    checklistDone: false,
    ...overrides,
  };
}

describe("brief-builder", () => {
  it("renders only confirmed items as facts and everything else as To be confirmed", () => {
    const items: BriefItem[] = [
      makeItem({
        id: "1",
        category: "pages",
        title: "Shop page",
        value: "24 stoneware items",
        status: "confirmed",
      }),
      makeItem({
        id: "2",
        category: "pages",
        title: "Blog",
        value: "Maybe add a blog later",
        status: "unclear",
      }),
      makeItem({
        id: "3",
        category: "pages",
        title: "Legal pages",
        value: "Privacy policy and terms",
        status: "missing",
        quote: null,
      }),
    ];

    const text = formatCategoryBriefText("pages", items);
    expect(text).toContain("- Shop page: 24 stoneware items");
    expect(text).toContain("- Blog: To be confirmed (unclear");
    expect(text).toContain("- Legal pages: To be confirmed (missing)");
  });

  it("outputs To be confirmed when a category has no items", () => {
    expect(formatCategoryBriefText("deadline", [])).toBe("To be confirmed");
  });

  it("never overwrites manually edited brief sections on sync", () => {
    const draft: BriefDraft = {
      sections: {
        projectOverview: "Custom overview by user",
        deliverables: "Old auto text",
        pages: "To be confirmed",
        features: "To be confirmed",
        content: "To be confirmed",
        constraints: "To be confirmed",
        deadline: "To be confirmed",
        responsibilities: "To be confirmed",
        definitionOfDone: "To be confirmed",
      },
      manuallyEditedKeys: ["projectOverview"],
    };

    const next = syncBriefSectionsPreservingManual(draft, [
      makeItem({ title: "CMS setup", value: "Headless CMS" }),
    ]);

    expect(next.sections.projectOverview).toBe("Custom overview by user");
    expect(next.sections.deliverables).toBe("- CMS setup: Headless CMS");
  });

  it("formats markdown checklist hiding unconfirmed deliverable details", () => {
    const items: BriefItem[] = [
      makeItem({
        id: "d1",
        title: "Wireframes",
        value: "Desktop and mobile wireframes",
        status: "confirmed",
        checklistDone: true,
      }),
      makeItem({
        id: "d2",
        title: "Copywriting",
        value: "Maybe write 5 pages",
        status: "unclear",
      }),
    ];
    const draft: BriefDraft = {
      sections: {
        projectOverview: "Studio site",
        deliverables: "- Wireframes: Desktop and mobile wireframes",
        pages: "To be confirmed",
        features: "To be confirmed",
        content: "To be confirmed",
        constraints: "To be confirmed",
        deadline: "To be confirmed",
        responsibilities: "To be confirmed",
        definitionOfDone: "To be confirmed",
      },
      manuallyEditedKeys: [],
    };
    const md = formatBriefAsMarkdown(draft, items);
    expect(md).toContain("- [x] Wireframes: Desktop and mobile wireframes");
    expect(md).toContain("- [ ] Copywriting: To be confirmed");
    expect(md).not.toContain("Maybe write 5 pages");
  });

  it("prioritises blocking questions before non-blocking and skips resolved", () => {
    const questions: ClientQuestion[] = [
      {
        id: "q1",
        question: "Do you prefer serif fonts?",
        priority: "non_blocking",
        reason: "Visual style detail.",
        relatedItemIds: [],
        resolved: false,
        manuallyEdited: false,
      },
      {
        id: "q2",
        question: "What is the launch deadline?",
        priority: "blocking",
        reason: "Needed to plan schedule.",
        relatedItemIds: [],
        resolved: false,
        manuallyEdited: false,
      },
      {
        id: "q3",
        question: "Already answered?",
        priority: "blocking",
        reason: "Done.",
        relatedItemIds: [],
        resolved: true,
        manuallyEdited: false,
      },
    ];
    const out = formatQuestionsAsText(questions);
    expect(out.indexOf("What is the launch deadline?")).toBeLessThan(
      out.indexOf("Do you prefer serif fonts?")
    );
    expect(out).not.toContain("Already answered?");
  });
});

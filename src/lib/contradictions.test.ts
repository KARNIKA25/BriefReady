import { describe, expect, it } from "vitest";
import {
  buildVerifiedContradictions,
  enforceContradictionsOnItemsAndQuestions,
  reopenContradiction,
  resolveContradiction,
} from "./contradictions";
import type { BriefItem, BriefSession, SourceDocument } from "./types";

const requestSource: SourceDocument = {
  id: "request",
  label: "Original request",
  kind: "request",
  text: "Launch strictly by 28 March. Actually we don't need to go live until June.",
  createdAt: "2026-12-29T00:00:00.000Z",
};

const replySource: SourceDocument = {
  id: "reply-1",
  label: "Client reply #1",
  kind: "reply",
  text: "Confirmed launch target is 15 July.",
  createdAt: "2026-12-29T01:00:00.000Z",
};

function makeItem(overrides: Partial<BriefItem> = {}): BriefItem {
  return {
    id: "item-deadline",
    category: "deadline",
    title: "Launch deadline",
    value: "28 March",
    status: "confirmed",
    quote: "Launch strictly by 28 March.",
    sourceId: "request",
    sourceLabel: "Original request",
    note: null,
    quoteVerification: {
      status: "verified",
      startIndex: 0,
      endIndex: 28,
      matchedText: "Launch strictly by 28 March.",
      reason: null,
    },
    manuallyEdited: false,
    checklistDone: false,
    ...overrides,
  };
}

function makeSession(
  items: BriefItem[],
  sources: SourceDocument[],
  contradictions: BriefSession["contradictions"]
): BriefSession {
  return {
    version: 1,
    createdAt: requestSource.createdAt,
    updatedAt: requestSource.createdAt,
    modelUsed: "gemini-helium",
    inputAssessment: {
      kind: "project_request",
      isWebsiteProject: true,
      message: "Website project.",
    },
    sources,
    items,
    questions: [],
    brief: {
      sections: {
        projectOverview: "Bakery redesign",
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
    contradictions,
    sampleOutput: null,
    mockupImage: null,
  };
}

describe("contradictions", () => {
  it("verifies both sides within a single request, downgrades item to unclear, and adds a blocking question", () => {
    const raw = [
      {
        id: "c1",
        topic: "Launch deadline",
        explanation: "Two different launch timelines are stated.",
        relatedItemIds: ["item-deadline"],
        quoteA: { text: "Launch strictly by 28 March.", sourceId: "request" },
        quoteB: {
          text: "don't need to go live until June.",
          sourceId: "request",
        },
      },
    ];

    const verified = buildVerifiedContradictions(raw, [requestSource]);
    expect(verified[0]?.quoteA.quoteVerification.status).toBe("verified");
    expect(verified[0]?.quoteB.quoteVerification.status).toBe("verified");

    const enforced = enforceContradictionsOnItemsAndQuestions(
      [makeItem()],
      [],
      verified
    );
    expect(enforced.items[0]?.status).toBe("unclear");
    expect(enforced.questions).toHaveLength(1);
    expect(enforced.questions[0]?.priority).toBe("blocking");

    // Re-running enforcement does NOT duplicate the question
    const enforcedAgain = enforceContradictionsOnItemsAndQuestions(
      enforced.items,
      enforced.questions,
      enforced.contradictions
    );
    expect(enforcedAgain.questions).toHaveLength(1);
  });

  it("handles cross-source conflicts (original request vs client reply)", () => {
    const raw = [
      {
        id: "c-cross",
        topic: "Launch date vs reply",
        explanation: "Client reply moved launch from March to July.",
        relatedItemIds: ["item-deadline"],
        quoteA: { text: "Launch strictly by 28 March.", sourceId: "request" },
        quoteB: {
          text: "Confirmed launch target is 15 July.",
          sourceId: "reply-1",
        },
      },
    ];

    const verified = buildVerifiedContradictions(raw, [
      requestSource,
      replySource,
    ]);
    expect(verified[0]?.quoteA.sourceLabel).toBe("Original request");
    expect(verified[0]?.quoteB.sourceLabel).toBe("Client reply #1");
    expect(verified[0]?.quoteA.quoteVerification.status).toBe("verified");
    expect(verified[0]?.quoteB.quoteVerification.status).toBe("verified");
  });

  it("resolves a conflict by choosing a verified quote and confirms the item + closes question", () => {
    const verified = buildVerifiedContradictions(
      [
        {
          id: "c2",
          topic: "Launch date",
          explanation: "March vs July",
          relatedItemIds: ["item-deadline"],
          quoteA: { text: "Launch strictly by 28 March.", sourceId: "request" },
          quoteB: {
            text: "Confirmed launch target is 15 July.",
            sourceId: "reply-1",
          },
        },
      ],
      [requestSource, replySource]
    );
    const enforced = enforceContradictionsOnItemsAndQuestions(
      [makeItem()],
      [],
      verified
    );
    const session = makeSession(
      enforced.items,
      [requestSource, replySource],
      enforced.contradictions
    );
    session.questions = enforced.questions;

    const resolved = resolveContradiction(session, "c2", "b");
    expect(resolved.contradictions[0]?.status).toBe("resolved");
    expect(resolved.items[0]?.status).toBe("confirmed");
    expect(resolved.items[0]?.sourceLabel).toBe("Client reply #1");
    expect(resolved.questions[0]?.resolved).toBe(true);

    const reopened = reopenContradiction(resolved, "c2");
    expect(reopened.contradictions[0]?.status).toBe("open");
    expect(reopened.items[0]?.status).toBe("unclear");
    expect(reopened.questions[0]?.resolved).toBe(false);
  });

  it("never confirms an item if the chosen contradiction quote failed verification", () => {
    const verified = buildVerifiedContradictions(
      [
        {
          id: "c3",
          topic: "Launch date",
          explanation: "One quote is hallucinated.",
          relatedItemIds: ["item-deadline"],
          quoteA: { text: "Launch strictly by 28 March.", sourceId: "request" },
          quoteB: { text: "Fake date not in source", sourceId: "request" },
        },
      ],
      [requestSource]
    );
    expect(verified[0]?.quoteB.quoteVerification.status).toBe("failed");

    const enforced = enforceContradictionsOnItemsAndQuestions(
      [makeItem()],
      [],
      verified
    );
    const session = makeSession(
      enforced.items,
      [requestSource],
      enforced.contradictions
    );
    session.questions = enforced.questions;

    const resolved = resolveContradiction(session, "c3", "b");
    expect(resolved.items[0]?.status).toBe("unclear");
    expect(resolved.items[0]?.quoteVerification.status).toBe("failed");
  });
});

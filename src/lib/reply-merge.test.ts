import { describe, expect, it } from "vitest";
import {
  acceptAllSafeChanges,
  applyItemChangeDecision,
  applyQuestionChangeDecision,
  buildPendingReplyBatch,
  rejectAllPendingChanges,
} from "./reply-merge";
import type { BriefItem, BriefSession, ClientQuestion, SourceDocument } from "./types";

const requestSource: SourceDocument = {
  id: "request",
  label: "Original request",
  kind: "request",
  text: "We need a website ASAP.",
  createdAt: "2026-12-29T00:00:00.000Z",
};

const replySource: SourceDocument = {
  id: "reply-1",
  label: "Client reply #1",
  kind: "reply",
  text: "Launch target is 20 June. Budget is £5,000 max.",
  createdAt: "2026-12-29T01:00:00.000Z",
};

function makeSession(items: BriefItem[], questions: ClientQuestion[] = []): BriefSession {
  return {
    version: 1,
    createdAt: requestSource.createdAt,
    updatedAt: requestSource.createdAt,
    modelUsed: "gemini-helium",
    inputAssessment: {
      kind: "project_request",
      isWebsiteProject: true,
      message: "Website request.",
    },
    sources: [requestSource, replySource],
    items,
    questions,
    brief: {
      sections: {
        projectOverview: "User-edited overview",
        deliverables: "To be confirmed",
        pages: "To be confirmed",
        features: "To be confirmed",
        content: "To be confirmed",
        constraints: "To be confirmed",
        deadline: "To be confirmed",
        responsibilities: "To be confirmed",
        definitionOfDone: "To be confirmed",
      },
      manuallyEditedKeys: ["projectOverview"],
    },
    pendingChanges: [],
    preview: null,
    contradictions: [],
    sampleOutput: null,
    mockupImage: null,
  };
}

describe("reply-merge", () => {
  it("verifies reply quotes against reply text and downgrades invalid quotes to unclear", () => {
    const existing: BriefItem[] = [
      {
        id: "item-1",
        category: "deadline",
        title: "Launch date",
        value: "ASAP",
        status: "unclear",
        quote: "ASAP",
        sourceId: "request",
        sourceLabel: "Original request",
        note: null,
        quoteVerification: {
          status: "verified",
          startIndex: 18,
          endIndex: 22,
          matchedText: "ASAP",
          reason: null,
        },
        manuallyEdited: false,
        checklistDone: false,
      },
    ];

    const batch = buildPendingReplyBatch({
      replySource,
      existingItems: existing,
      existingQuestions: [],
      response: {
        summary: "Client clarified launch date and budget.",
        itemChanges: [
          {
            kind: "update",
            targetItemId: "item-1",
            category: "deadline",
            title: "Launch date",
            value: "20 June",
            status: "confirmed",
            quote: "Launch target is 20 June.",
            note: null,
            reason: "Client gave a specific launch date.",
          },
          {
            kind: "add",
            targetItemId: null,
            category: "constraints",
            title: "Budget",
            value: "£6,000",
            status: "confirmed",
            quote: "Budget is £6,000",
            note: null,
            reason: "Hallucinated budget amount.",
          },
        ],
        questionChanges: [],
        contradictions: [],
      },
    });

    expect(batch.itemChanges[0]?.after.status).toBe("confirmed");
    expect(batch.itemChanges[0]?.after.sourceLabel).toBe("Client reply #1");
    expect(batch.itemChanges[0]?.after.quoteVerification.status).toBe("verified");

    // Failed quote MUST downgrade to unclear and flag
    expect(batch.itemChanges[1]?.after.status).toBe("unclear");
    expect(batch.itemChanges[1]?.after.quoteVerification.status).toBe("failed");
  });

  it("protects manually edited items during acceptAllSafeChanges and preserves manual brief sections", () => {
    const manualItem: BriefItem = {
      id: "item-manual",
      category: "deadline",
      title: "Launch date",
      value: "Agreed on call: 1 July",
      status: "confirmed",
      quote: "ASAP",
      sourceId: "request",
      sourceLabel: "Original request",
      note: null,
      quoteVerification: {
        status: "verified",
        startIndex: 18,
        endIndex: 22,
        matchedText: "ASAP",
        reason: null,
      },
      manuallyEdited: true,
      checklistDone: false,
    };

    const batch = buildPendingReplyBatch({
      replySource,
      existingItems: [manualItem],
      existingQuestions: [],
      batchId: "b1",
      response: {
        summary: "Client updated deadline and budget.",
        itemChanges: [
          {
            kind: "update",
            targetItemId: "item-manual",
            category: "deadline",
            title: "Launch date",
            value: "20 June",
            status: "confirmed",
            quote: "Launch target is 20 June.",
            note: null,
            reason: "New deadline stated.",
          },
          {
            kind: "add",
            targetItemId: null,
            category: "constraints",
            title: "Budget cap",
            value: "£5,000 max",
            status: "confirmed",
            quote: "Budget is £5,000 max.",
            note: null,
            reason: "Client stated maximum budget.",
          },
        ],
        questionChanges: [],
        contradictions: [],
      },
    });

    expect(batch.itemChanges[0]?.isManualTarget).toBe(true);
    expect(batch.itemChanges[1]?.isManualTarget).toBe(false);

    const session = { ...makeSession([manualItem]), pendingChanges: [batch] };
    const afterSafeAccept = acceptAllSafeChanges(session, "b1");

    // Manual item was NOT overwritten and stays pending!
    expect(afterSafeAccept.items.find((i) => i.id === "item-manual")?.value).toBe(
      "Agreed on call: 1 July"
    );
    expect(
      afterSafeAccept.pendingChanges[0]?.itemChanges[0]?.decision
    ).toBe("pending");

    // Safe new item WAS accepted!
    expect(afterSafeAccept.items).toHaveLength(2);
    expect(afterSafeAccept.items[1]?.sourceLabel).toBe("Client reply #1");
    expect(
      afterSafeAccept.pendingChanges[0]?.itemChanges[1]?.decision
    ).toBe("accepted");

    // Manual brief section was NOT overwritten!
    expect(afterSafeAccept.brief.sections.projectOverview).toBe(
      "User-edited overview"
    );
    expect(afterSafeAccept.brief.sections.constraints).toContain("£5,000 max");
  });

  it("applies explicit individual accept/reject and question resolutions", () => {
    const q: ClientQuestion = {
      id: "q-1",
      question: "What is the launch date?",
      priority: "blocking",
      reason: "Needed for scheduling.",
      relatedItemIds: [],
      resolved: false,
      manuallyEdited: false,
    };

    const batch = buildPendingReplyBatch({
      replySource,
      existingItems: [],
      existingQuestions: [q],
      batchId: "b2",
      response: {
        summary: "Answered deadline.",
        itemChanges: [
          {
            kind: "add",
            targetItemId: null,
            category: "deadline",
            title: "Launch date",
            value: "20 June",
            status: "confirmed",
            quote: "Launch target is 20 June.",
            note: null,
            reason: "New date.",
          },
        ],
        questionChanges: [
          {
            kind: "resolve",
            targetQuestionId: "q-1",
            question: null,
            priority: null,
            reason: "Client answered 20 June.",
            relatedItemIds: [],
            quote: "Launch target is 20 June.",
          },
        ],
        contradictions: [],
      },
    });

    let session = { ...makeSession([], [q]), pendingChanges: [batch] };
    session = applyItemChangeDecision(session, "b2", "b2-ic-1", "rejected");
    expect(session.items).toHaveLength(0);

    session = applyQuestionChangeDecision(session, "b2", "b2-qc-1", "accepted");
    expect(session.questions[0]?.resolved).toBe(true);
  });

  it("rejectAllPendingChanges marks all pending entries rejected without touching items", () => {
    const batch = buildPendingReplyBatch({
      replySource,
      existingItems: [],
      existingQuestions: [],
      batchId: "b3",
      response: {
        summary: "Reply updates.",
        itemChanges: [
          {
            kind: "add",
            targetItemId: null,
            category: "constraints",
            title: "Budget",
            value: "£5,000 max",
            status: "confirmed",
            quote: "Budget is £5,000 max.",
            note: null,
            reason: "New budget.",
          },
        ],
        questionChanges: [],
        contradictions: [],
      },
    });

    const session = { ...makeSession([]), pendingChanges: [batch] };
    const rejected = rejectAllPendingChanges(session, "b3");
    expect(rejected.items).toHaveLength(0);
    expect(rejected.pendingChanges[0]?.itemChanges[0]?.decision).toBe("rejected");
  });
});

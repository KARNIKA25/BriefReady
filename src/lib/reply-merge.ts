import { syncBriefSectionsPreservingManual } from "./brief-builder";
import { verifyQuote } from "./quote-verifier";
import type { ReplyResponse } from "./schemas";
import type {
  BriefItem,
  BriefSession,
  ChangeDecision,
  ClientQuestion,
  PendingReplyBatch,
  ProposedItemChange,
  ProposedItemSnapshot,
  ProposedQuestionChange,
  QuoteVerification,
  SourceDocument,
} from "./types";

const NOT_APPLICABLE_VERIFICATION: QuoteVerification = {
  status: "not_applicable",
  startIndex: null,
  endIndex: null,
  matchedText: null,
  reason: null,
};

function snapshotFromItem(item: BriefItem): ProposedItemSnapshot {
  return {
    category: item.category,
    title: item.title,
    value: item.value,
    status: item.status,
    quote: item.quote,
    sourceId: item.sourceId,
    sourceLabel: item.sourceLabel,
    note: item.note,
    quoteVerification: item.quoteVerification,
  };
}

/**
 * Converts a validated LLM reply analysis into a PendingReplyBatch with every
 * quote deterministically verified against the new client reply source.
 */
export function buildPendingReplyBatch(params: {
  replySource: SourceDocument;
  existingItems: BriefItem[];
  existingQuestions: ClientQuestion[];
  response: ReplyResponse;
  batchId?: string;
}): PendingReplyBatch {
  const { replySource, existingItems, existingQuestions, response } = params;
  const batchId = params.batchId ?? `batch-${replySource.id}`;
  const itemById = new Map(existingItems.map((item) => [item.id, item]));
  const questionById = new Map(existingQuestions.map((q) => [q.id, q]));

  const itemChanges: ProposedItemChange[] = [];

  response.itemChanges.forEach((raw, idx) => {
    const existing =
      raw.kind === "update" && raw.targetItemId
        ? itemById.get(raw.targetItemId) ?? null
        : null;

    const kind = existing ? "update" : "add";
    const isMissing = raw.status === "missing";
    const rawQuote = isMissing ? null : raw.quote?.trim() || null;

    let finalStatus = raw.status;
    let verification: QuoteVerification = NOT_APPLICABLE_VERIFICATION;

    if (!isMissing) {
      verification = verifyQuote(rawQuote, replySource.text);
      if (verification.status === "failed") {
        // Downgrade unverified reply quotes to Unclear and flag for review.
        finalStatus = "unclear";
      }
    }

    const after: ProposedItemSnapshot = {
      category: raw.category,
      title: raw.title.trim(),
      value: raw.value.trim(),
      status: finalStatus,
      quote: rawQuote,
      sourceId: isMissing ? null : replySource.id,
      sourceLabel: isMissing ? null : replySource.label,
      note: raw.note?.trim() || null,
      quoteVerification: verification,
    };

    // Skip exact no-op updates
    if (
      existing &&
      existing.category === after.category &&
      existing.title === after.title &&
      existing.value === after.value &&
      existing.status === after.status &&
      existing.quote === after.quote
    ) {
      return;
    }

    itemChanges.push({
      id: `${batchId}-ic-${idx + 1}`,
      kind,
      targetItemId: existing ? existing.id : null,
      before: existing ? snapshotFromItem(existing) : null,
      after,
      reason: raw.reason.trim(),
      isManualTarget: existing ? existing.manuallyEdited : false,
      decision: "pending",
    });
  });

  const questionChanges: ProposedQuestionChange[] = [];

  response.questionChanges.forEach((raw, idx) => {
    const rawQuote = raw.quote?.trim() || null;
    const verification = rawQuote
      ? verifyQuote(rawQuote, replySource.text)
      : NOT_APPLICABLE_VERIFICATION;

    if (raw.kind === "resolve") {
      if (!raw.targetQuestionId) return;
      const target = questionById.get(raw.targetQuestionId);
      if (!target || target.resolved) return;

      questionChanges.push({
        id: `${batchId}-qc-${idx + 1}`,
        kind: "resolve",
        targetQuestionId: target.id,
        question: target.question,
        priority: target.priority,
        reason: raw.reason.trim(),
        relatedItemIds: raw.relatedItemIds,
        sourceId: replySource.id,
        sourceLabel: replySource.label,
        quote: rawQuote,
        quoteVerification: verification,
        isManualTarget: target.manuallyEdited,
        decision: "pending",
      });
      return;
    }

    const qText = raw.question?.trim();
    if (!qText) return;

    questionChanges.push({
      id: `${batchId}-qc-${idx + 1}`,
      kind: "add",
      targetQuestionId: null,
      question: qText,
      priority: raw.priority ?? "non_blocking",
      reason: raw.reason.trim(),
      relatedItemIds: raw.relatedItemIds,
      sourceId: replySource.id,
      sourceLabel: replySource.label,
      quote: rawQuote,
      quoteVerification: verification,
      isManualTarget: false,
      decision: "pending",
    });
  });

  return {
    id: batchId,
    sourceId: replySource.id,
    sourceLabel: replySource.label,
    createdAt: replySource.createdAt,
    summary: response.summary.trim(),
    itemChanges,
    questionChanges,
  };
}

function applySingleItemChange(
  items: BriefItem[],
  change: ProposedItemChange
): BriefItem[] {
  if (change.kind === "update" && change.targetItemId) {
    const exists = items.some((i) => i.id === change.targetItemId);
    if (exists) {
      return items.map((item) => {
        if (item.id !== change.targetItemId) return item;
        return {
          ...item,
          ...change.after,
          // Keep manual flag intact if the user had edited it earlier so future
          // replies continue asking explicitly before overwriting.
          manuallyEdited: item.manuallyEdited,
        };
      });
    }
  }

  const newItem: BriefItem = {
    id: `item-${change.id}`,
    ...change.after,
    manuallyEdited: false,
    checklistDone: false,
  };
  return [...items, newItem];
}

export function applyItemChangeDecision(
  session: BriefSession,
  batchId: string,
  changeId: string,
  decision: Exclude<ChangeDecision, "pending">
): BriefSession {
  let nextItems = session.items;
  const nextBatches = session.pendingChanges.map((batch) => {
    if (batch.id !== batchId) return batch;
    return {
      ...batch,
      itemChanges: batch.itemChanges.map((change) => {
        if (change.id !== changeId || change.decision !== "pending") {
          return change;
        }
        if (decision === "accepted") {
          nextItems = applySingleItemChange(nextItems, change);
        }
        return { ...change, decision };
      }),
    };
  });

  return {
    ...session,
    items: nextItems,
    pendingChanges: nextBatches,
    brief: syncBriefSectionsPreservingManual(session.brief, nextItems),
  };
}

/**
 * Accepts only pending item changes whose target item was NOT manually edited.
 * Manually edited items stay pending so they are never overwritten silently.
 */
export function acceptAllSafeChanges(
  session: BriefSession,
  batchId: string
): BriefSession {
  let nextItems = session.items;
  let nextQuestions = session.questions;

  const nextBatches = session.pendingChanges.map((batch) => {
    if (batch.id !== batchId) return batch;

    const itemChanges = batch.itemChanges.map((change) => {
      if (change.decision !== "pending" || change.isManualTarget) {
        return change;
      }
      nextItems = applySingleItemChange(nextItems, change);
      return { ...change, decision: "accepted" as const };
    });

    const questionChanges = batch.questionChanges.map((qc) => {
      if (qc.decision !== "pending" || qc.isManualTarget) {
        return qc;
      }
      nextQuestions = applySingleQuestionChange(nextQuestions, qc);
      return { ...qc, decision: "accepted" as const };
    });

    return { ...batch, itemChanges, questionChanges };
  });

  return {
    ...session,
    items: nextItems,
    questions: nextQuestions,
    pendingChanges: nextBatches,
    brief: syncBriefSectionsPreservingManual(session.brief, nextItems),
  };
}

export function rejectAllPendingChanges(
  session: BriefSession,
  batchId: string
): BriefSession {
  const nextBatches = session.pendingChanges.map((batch) => {
    if (batch.id !== batchId) return batch;
    return {
      ...batch,
      itemChanges: batch.itemChanges.map((c) =>
        c.decision === "pending" ? { ...c, decision: "rejected" as const } : c
      ),
      questionChanges: batch.questionChanges.map((q) =>
        q.decision === "pending" ? { ...q, decision: "rejected" as const } : q
      ),
    };
  });

  return { ...session, pendingChanges: nextBatches };
}

function applySingleQuestionChange(
  questions: ClientQuestion[],
  qc: ProposedQuestionChange
): ClientQuestion[] {
  if (qc.kind === "resolve" && qc.targetQuestionId) {
    return questions.map((q) =>
      q.id === qc.targetQuestionId ? { ...q, resolved: true } : q
    );
  }
  if (qc.kind === "add" && qc.question) {
    const newQ: ClientQuestion = {
      id: `q-${qc.id}`,
      question: qc.question,
      priority: qc.priority ?? "non_blocking",
      reason: qc.reason,
      relatedItemIds: qc.relatedItemIds,
      resolved: false,
      manuallyEdited: false,
    };
    return [newQ, ...questions];
  }
  return questions;
}

export function applyQuestionChangeDecision(
  session: BriefSession,
  batchId: string,
  qChangeId: string,
  decision: Exclude<ChangeDecision, "pending">
): BriefSession {
  let nextQuestions = session.questions;
  const nextBatches = session.pendingChanges.map((batch) => {
    if (batch.id !== batchId) return batch;
    return {
      ...batch,
      questionChanges: batch.questionChanges.map((qc) => {
        if (qc.id !== qChangeId || qc.decision !== "pending") return qc;
        if (decision === "accepted") {
          nextQuestions = applySingleQuestionChange(nextQuestions, qc);
        }
        return { ...qc, decision };
      }),
    };
  });

  return {
    ...session,
    questions: nextQuestions,
    pendingChanges: nextBatches,
  };
}

export function countPendingInBatch(batch: PendingReplyBatch): number {
  return (
    batch.itemChanges.filter((c) => c.decision === "pending").length +
    batch.questionChanges.filter((q) => q.decision === "pending").length
  );
}

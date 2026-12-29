import { syncBriefSectionsPreservingManual } from "./brief-builder";
import { syncPreviewWithBriefItems } from "./preview-sync";
import { verifyQuote } from "./quote-verifier";
import type { RawContradiction } from "./schemas";
import type {
  BriefItem,
  BriefSession,
  ClientQuestion,
  Contradiction,
  ContradictionQuote,
  SourceDocument,
} from "./types";

function verifySide(
  raw: { text: string; sourceId: string },
  sources: SourceDocument[]
): ContradictionQuote {
  const source =
    sources.find((s) => s.id === raw.sourceId) ??
    sources.find(
      (s) => verifyQuote(raw.text, s.text).status === "verified"
    );

  if (!source) {
    return {
      text: raw.text.trim(),
      sourceId: raw.sourceId,
      sourceLabel: raw.sourceId,
      quoteVerification: {
        status: "failed",
        startIndex: null,
        endIndex: null,
        matchedText: null,
        reason: `Referenced source "${raw.sourceId}" was not found.`,
      },
    };
  }

  return {
    text: raw.text.trim(),
    sourceId: source.id,
    sourceLabel: source.label,
    quoteVerification: verifyQuote(raw.text, source.text),
  };
}

export function buildVerifiedContradictions(
  rawList: RawContradiction[],
  sources: SourceDocument[],
  idPrefix = "conflict"
): Contradiction[] {
  return rawList.map((raw, idx) => ({
    id: raw.id.trim() || `${idPrefix}-${idx + 1}`,
    topic: raw.topic.trim(),
    explanation: raw.explanation.trim(),
    relatedItemIds: raw.relatedItemIds,
    quoteA: verifySide(raw.quoteA, sources),
    quoteB: verifySide(raw.quoteB, sources),
    questionId: null,
    status: "open",
    resolution: null,
  }));
}

/**
 * Enforces integrity for all open contradictions:
 * - Every related item is forced to status='unclear' (never 'confirmed').
 * - A Blocking client question is ensured for each open contradiction.
 */
export function enforceContradictionsOnItemsAndQuestions(
  items: BriefItem[],
  questions: ClientQuestion[],
  contradictions: Contradiction[]
): {
  items: BriefItem[];
  questions: ClientQuestion[];
  contradictions: Contradiction[];
} {
  const conflictedItemIds = new Set<string>();
  const nextQuestions = [...questions];

  const nextContradictions = contradictions.map((conflict) => {
    if (conflict.status !== "open") return conflict;

    for (const itemId of conflict.relatedItemIds) {
      conflictedItemIds.add(itemId);
    }

    const expectedQId = conflict.questionId ?? `q-conflict-${conflict.id}`;
    const hasQuestion = nextQuestions.some((q) => q.id === expectedQId);

    if (!hasQuestion) {
      nextQuestions.unshift({
        id: expectedQId,
        question: `Conflicting requirement on "${conflict.topic}": please confirm whether "${conflict.quoteA.text}" (${conflict.quoteA.sourceLabel}) or "${conflict.quoteB.text}" (${conflict.quoteB.sourceLabel}) is correct.`,
        priority: "blocking",
        reason: `Contradiction detected — ${conflict.explanation}`,
        relatedItemIds: conflict.relatedItemIds,
        resolved: false,
        manuallyEdited: false,
      });
    }

    return {
      ...conflict,
      questionId: expectedQId,
    };
  });

  const nextItems = items.map((item) => {
    if (conflictedItemIds.has(item.id) && item.status === "confirmed") {
      return {
        ...item,
        status: "unclear" as const,
      };
    }
    return item;
  });

  return {
    items: nextItems,
    questions: nextQuestions,
    contradictions: nextContradictions,
  };
}

export function resolveContradiction(
  session: BriefSession,
  contradictionId: string,
  chosen: "a" | "b"
): BriefSession {
  const target = session.contradictions.find((c) => c.id === contradictionId);
  if (!target) return session;

  const chosenQuote = chosen === "a" ? target.quoteA : target.quoteB;
  const now = new Date().toISOString();

  const nextContradictions = session.contradictions.map((c) =>
    c.id === contradictionId
      ? {
          ...c,
          status: "resolved" as const,
          resolution: {
            chosen,
            summary: `User selected quote ${chosen.toUpperCase()} from ${chosenQuote.sourceLabel}.`,
            resolvedAt: now,
          },
        }
      : c
  );

  const stillConflictedIds = new Set<string>();
  for (const c of nextContradictions) {
    if (c.status === "open") {
      for (const id of c.relatedItemIds) stillConflictedIds.add(id);
    }
  }

  const nextItems = session.items.map((item) => {
    if (!target.relatedItemIds.includes(item.id)) return item;
    const isVerified = chosenQuote.quoteVerification.status === "verified";
    const stillConflicted = stillConflictedIds.has(item.id);

    return {
      ...item,
      quote: chosenQuote.text,
      sourceId: chosenQuote.sourceId,
      sourceLabel: chosenQuote.sourceLabel,
      quoteVerification: chosenQuote.quoteVerification,
      // Only confirm if the chosen quote passed deterministic verification
      // AND no other open contradiction still affects this item.
      status:
        isVerified && !stillConflicted
          ? ("confirmed" as const)
          : ("unclear" as const),
      note: `Resolved conflict "${target.topic}" using quote ${chosen.toUpperCase()} (${chosenQuote.sourceLabel}).`,
    };
  });

  const nextQuestions = session.questions.map((q) =>
    target.questionId && q.id === target.questionId
      ? { ...q, resolved: true }
      : q
  );

  return {
    ...session,
    contradictions: nextContradictions,
    items: nextItems,
    questions: nextQuestions,
    brief: syncBriefSectionsPreservingManual(session.brief, nextItems),
    preview: syncPreviewWithBriefItems(session.preview, nextItems),
  };
}

export function reopenContradiction(
  session: BriefSession,
  contradictionId: string
): BriefSession {
  const nextContradictions = session.contradictions.map((c) =>
    c.id === contradictionId
      ? { ...c, status: "open" as const, resolution: null }
      : c
  );

  const enforced = enforceContradictionsOnItemsAndQuestions(
    session.items,
    session.questions.map((q) => {
      const match = nextContradictions.find((c) => c.id === contradictionId);
      if (match?.questionId && q.id === match.questionId) {
        return { ...q, resolved: false };
      }
      return q;
    }),
    nextContradictions
  );

  return {
    ...session,
    contradictions: enforced.contradictions,
    items: enforced.items,
    questions: enforced.questions,
    brief: syncBriefSectionsPreservingManual(session.brief, enforced.items),
    preview: syncPreviewWithBriefItems(session.preview, enforced.items),
  };
}

export function getOpenConflictItemIds(
  contradictions: Contradiction[]
): Set<string> {
  const ids = new Set<string>();
  for (const c of contradictions) {
    if (c.status === "open") {
      for (const id of c.relatedItemIds) ids.add(id);
    }
  }
  return ids;
}

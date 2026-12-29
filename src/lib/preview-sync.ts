import { verifyQuote } from "./quote-verifier";
import type { PreviewResponse } from "./schemas";
import type {
  BriefDraft,
  BriefItem,
  BriefSession,
  ClientQuestion,
  DraftLayoutPreview,
  PreviewPage,
  PreviewSection,
  QuoteVerification,
  SourceDocument,
} from "./types";

const NOT_APPLICABLE: QuoteVerification = {
  status: "not_applicable",
  startIndex: null,
  endIndex: null,
  matchedText: null,
  reason: null,
};

/**
 * Computes a deterministic lightweight fingerprint of brief state so the UI
 * knows when the draft layout preview is out of date and needs refreshing.
 */
export function computeBriefFingerprint(
  items: BriefItem[],
  brief: BriefDraft,
  isWebsiteProject: boolean
): string {
  const payload = JSON.stringify({
    w: isWebsiteProject,
    items: items.map((i) => [
      i.id,
      i.category,
      i.title,
      i.value,
      i.status,
      i.quote,
      i.sourceId,
    ]),
    sections: brief.sections,
  });

  // FNV-1a 32-bit hash for compact, deterministic change detection
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `bf-${(hash >>> 0).toString(16)}`;
}

/**
 * Converts a validated LLM layout JSON response into a DraftLayoutPreview with
 * deterministic quote verification on every section.
 * - Confirmed sections with failed quotes are downgraded to 'unclear' and all
 *   their fields are reset to unconfirmed ("To be confirmed").
 * - Suggested or unclear sections NEVER display confirmed text fields.
 */
export function buildVerifiedPreview(params: {
  response: PreviewResponse;
  sources: SourceDocument[];
  briefFingerprint: string;
  generatedAt?: string;
}): DraftLayoutPreview {
  const { response, sources, briefFingerprint } = params;
  const generatedAt = params.generatedAt ?? new Date().toISOString();

  if (!response.canPreview || response.pages.length === 0) {
    return {
      canPreview: false,
      reasonIfNoPreview:
        response.reasonIfNoPreview?.trim() ||
        "There is not enough information in the brief to sketch a meaningful website layout yet.",
      pages: [],
      generatedAt,
      briefFingerprint,
    };
  }

  const pages: PreviewPage[] = response.pages.map((page, pIdx) => ({
    id: page.id.trim() || `page-${pIdx + 1}`,
    name: page.name.trim(),
    route: page.route.trim() || "/",
    sections: page.sections.map((section, sIdx): PreviewSection => {
      const id = section.id.trim() || `page-${pIdx + 1}-sec-${sIdx + 1}`;
      const rawQuote = section.quote?.trim() || null;

      let source: SourceDocument | undefined;
      if (section.sourceId) {
        source = sources.find((s) => s.id === section.sourceId);
      } else if (rawQuote) {
        source = sources.find((s) => verifyQuote(rawQuote, s.text).status === "verified");
      }

      let verification: QuoteVerification = NOT_APPLICABLE;
      let finalStatus = section.status;

      if (finalStatus === "confirmed") {
        if (!rawQuote || !source) {
          finalStatus = "unclear";
          verification = {
            status: "failed",
            startIndex: null,
            endIndex: null,
            matchedText: null,
            reason: "Confirmed wireframe section lacked a verifiable source quote.",
          };
        } else {
          verification = verifyQuote(rawQuote, source.text);
          if (verification.status === "failed") {
            finalStatus = "unclear";
          }
        }
      } else if (rawQuote && source) {
        verification = verifyQuote(rawQuote, source.text);
      }

      const fields = section.fields.map((field) => {
        if (finalStatus !== "confirmed") {
          return {
            label: field.label.trim(),
            isConfirmed: false,
            confirmedText: null,
          };
        }
        return {
          label: field.label.trim(),
          isConfirmed: Boolean(field.isConfirmed && field.confirmedText?.trim()),
          confirmedText:
            field.isConfirmed && field.confirmedText?.trim()
              ? field.confirmedText.trim()
              : null,
        };
      });

      return {
        id,
        type: section.type,
        label: section.label.trim(),
        status: finalStatus,
        quote: rawQuote,
        sourceId: source?.id ?? section.sourceId ?? null,
        sourceLabel: source?.label ?? null,
        quoteVerification: verification,
        relatedItemIds: section.relatedItemIds,
        fields,
        userDecision: "none",
        questionId: null,
      };
    }),
  }));

  return {
    canPreview: true,
    reasonIfNoPreview: null,
    pages,
    generatedAt,
    briefFingerprint,
  };
}

/**
 * Deterministically downgrades any confirmed wireframe section whose linked
 * brief items were deleted or are no longer Confirmed.
 */
export function syncPreviewWithBriefItems(
  preview: DraftLayoutPreview | null,
  items: BriefItem[]
): DraftLayoutPreview | null {
  if (!preview || !preview.canPreview) return preview;
  const itemById = new Map(items.map((i) => [i.id, i]));

  const nextPages = preview.pages.map((page) => ({
    ...page,
    sections: page.sections.map((section) => {
      if (section.status !== "confirmed" || section.relatedItemIds.length === 0) {
        return section;
      }
      const hasAnyConfirmed = section.relatedItemIds.some((id) => {
        const item = itemById.get(id);
        return item && item.status === "confirmed";
      });
      if (!hasAnyConfirmed) {
        return {
          ...section,
          status: "unclear" as const,
          fields: section.fields.map((f) => ({
            ...f,
            isConfirmed: false,
            confirmedText: null,
          })),
        };
      }
      return section;
    }),
  }));

  return { ...preview, pages: nextPages };
}

/**
 * Marks a suggested or unclear section as Kept.
 * IMPORTANT: Keep NEVER marks the section Confirmed — it stays labeled
 * "Suggestion, not confirmed" and adds a client question to confirm it.
 */
export function applySectionKeep(
  session: BriefSession,
  pageId: string,
  sectionId: string
): BriefSession {
  if (!session.preview) return session;

  let addedQuestion: ClientQuestion | null = null;

  const nextPages = session.preview.pages.map((page) => {
    if (page.id !== pageId) return page;
    return {
      ...page,
      sections: page.sections.map((section) => {
        if (section.id !== sectionId || section.status === "confirmed") {
          return section;
        }
        const alreadyExists =
          section.questionId !== null &&
          session.questions.some((q) => q.id === section.questionId);
        const qId = section.questionId ?? `q-layout-${page.id}-${section.id}`;

        if (!alreadyExists) {
          addedQuestion = {
            id: qId,
            question: `On the ${page.name} page, should we include the "${section.label}" section?`,
            priority: "non_blocking",
            reason:
              "Shown as a draft layout suggestion — confirm scope and required content before building.",
            relatedItemIds: section.relatedItemIds,
            resolved: false,
            manuallyEdited: false,
          };
        }

        return {
          ...section,
          // Strictly preserve suggested/unclear status; NEVER set to "confirmed".
          status: section.status,
          userDecision: "kept" as const,
          questionId: qId,
        };
      }),
    };
  });

  return {
    ...session,
    preview: { ...session.preview, pages: nextPages },
    questions: addedQuestion
      ? [...session.questions, addedQuestion]
      : session.questions,
  };
}

export function applySectionRemove(
  session: BriefSession,
  pageId: string,
  sectionId: string
): BriefSession {
  if (!session.preview) return session;
  const nextPages = session.preview.pages.map((page) => {
    if (page.id !== pageId) return page;
    return {
      ...page,
      sections: page.sections.map((section) =>
        section.id === sectionId
          ? { ...section, userDecision: "removed" as const }
          : section
      ),
    };
  });
  return { ...session, preview: { ...session.preview, pages: nextPages } };
}

export function applySectionRestore(
  session: BriefSession,
  pageId: string,
  sectionId: string
): BriefSession {
  if (!session.preview) return session;
  const nextPages = session.preview.pages.map((page) => {
    if (page.id !== pageId) return page;
    return {
      ...page,
      sections: page.sections.map((section) =>
        section.id === sectionId && section.userDecision === "removed"
          ? { ...section, userDecision: "none" as const }
          : section
      ),
    };
  });
  return { ...session, preview: { ...session.preview, pages: nextPages } };
}

export function hasEnoughInfoForPreview(
  isWebsiteProject: boolean,
  items: BriefItem[]
): { ok: boolean; reason: string | null } {
  if (!isWebsiteProject) {
    return {
      ok: false,
      reason:
        "This request does not appear to be for a website or web interface, so no draft layout preview is shown.",
    };
  }

  const groundedScope = items.filter(
    (item) =>
      (item.category === "pages" ||
        item.category === "features" ||
        item.category === "deliverables") &&
      (item.status === "confirmed" || item.status === "unclear")
  );

  if (groundedScope.length < 1) {
    return {
      ok: false,
      reason:
        "There is too little confirmed or quoted information about pages or features to draft a layout without guessing. Clarify the core pages and goals with the client first.",
    };
  }

  return { ok: true, reason: null };
}

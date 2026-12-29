import {
  BRIEF_CATEGORIES,
  type BriefCategory,
  type BriefDraft,
  type BriefDraftSections,
  type BriefItem,
  type BriefSectionKey,
  type ClientQuestion,
} from "./types";

const CATEGORY_TO_SECTION_KEY: Record<BriefCategory, BriefSectionKey> = {
  deliverables: "deliverables",
  pages: "pages",
  features: "features",
  content: "content",
  constraints: "constraints",
  deadline: "deadline",
  responsibilities: "responsibilities",
  definition_of_done: "definitionOfDone",
};

export function formatCategoryBriefText(
  category: BriefCategory,
  items: BriefItem[]
): string {
  const categoryItems = items.filter((item) => item.category === category);
  if (categoryItems.length === 0) {
    return "To be confirmed";
  }

  return categoryItems
    .map((item) => {
      if (item.status === "confirmed") {
        return `- ${item.title}: ${item.value}`;
      }
      if (item.status === "unclear") {
        return `- ${item.title}: To be confirmed (unclear — ${item.value})`;
      }
      return `- ${item.title}: To be confirmed (missing)`;
    })
    .join("\n");
}

export function buildProjectOverview(
  llmOverview: string,
  items: BriefItem[]
): string {
  const confirmed = items.filter((item) => item.status === "confirmed");
  if (confirmed.length === 0) {
    return "To be confirmed — no explicit project details have been confirmed yet.";
  }

  const trimmed = llmOverview.trim();
  if (!trimmed) {
    return confirmed
      .slice(0, 3)
      .map((item) => `${item.title}: ${item.value}`)
      .join(". ");
  }
  return trimmed;
}

export function generateBriefSections(
  items: BriefItem[],
  overviewCandidate: string
): BriefDraftSections {
  const sections: BriefDraftSections = {
    projectOverview: buildProjectOverview(overviewCandidate, items),
    deliverables: formatCategoryBriefText("deliverables", items),
    pages: formatCategoryBriefText("pages", items),
    features: formatCategoryBriefText("features", items),
    content: formatCategoryBriefText("content", items),
    constraints: formatCategoryBriefText("constraints", items),
    deadline: formatCategoryBriefText("deadline", items),
    responsibilities: formatCategoryBriefText("responsibilities", items),
    definitionOfDone: formatCategoryBriefText("definition_of_done", items),
  };

  return sections;
}

/**
 * Rebuilds any brief sections the user has NOT manually edited.
 * Manually edited sections are never silently overwritten.
 */
export function syncBriefSectionsPreservingManual(
  current: BriefDraft,
  items: BriefItem[],
  overviewCandidate?: string
): BriefDraft {
  const manualSet = new Set<BriefSectionKey>(current.manuallyEditedKeys);
  const generated = generateBriefSections(
    items,
    overviewCandidate ?? current.sections.projectOverview
  );

  const nextSections: BriefDraftSections = { ...current.sections };
  if (!manualSet.has("projectOverview")) {
    nextSections.projectOverview = generated.projectOverview;
  }
  for (const category of BRIEF_CATEGORIES) {
    const key = CATEGORY_TO_SECTION_KEY[category];
    if (!manualSet.has(key)) {
      nextSections[key] = generated[key];
    }
  }

  return {
    sections: nextSections,
    manuallyEditedKeys: current.manuallyEditedKeys,
  };
}

export function getDeliverablesChecklist(items: BriefItem[]): BriefItem[] {
  return items.filter((item) => item.category === "deliverables");
}

export function formatBriefAsMarkdown(
  brief: BriefDraft,
  items: BriefItem[]
): string {
  const checklist = getDeliverablesChecklist(items);
  const checklistLines =
    checklist.length === 0
      ? ["- [ ] To be confirmed"]
      : checklist.map((item) => {
          const check = item.checklistDone ? "x" : " ";
          const text =
            item.status === "confirmed"
              ? `${item.title}: ${item.value}`
              : `${item.title}: To be confirmed`;
          return `- [${check}] ${text}`;
        });

  return [
    "# Draft Project Brief",
    "",
    "> Only Confirmed items are listed as facts. Everything else reads \"To be confirmed\".",
    "",
    "## Project overview",
    brief.sections.projectOverview || "To be confirmed",
    "",
    "## Deliverables",
    brief.sections.deliverables || "To be confirmed",
    "",
    "## Deliverables checklist",
    ...checklistLines,
    "",
    "## Pages",
    brief.sections.pages || "To be confirmed",
    "",
    "## Features",
    brief.sections.features || "To be confirmed",
    "",
    "## Content",
    brief.sections.content || "To be confirmed",
    "",
    "## Constraints",
    brief.sections.constraints || "To be confirmed",
    "",
    "## Deadline",
    brief.sections.deadline || "To be confirmed",
    "",
    "## Responsibilities",
    brief.sections.responsibilities || "To be confirmed",
    "",
    "## Definition of done",
    brief.sections.definitionOfDone || "To be confirmed",
  ].join("\n");
}

export function sortQuestionsByPriority(
  questions: ClientQuestion[]
): ClientQuestion[] {
  return [...questions].sort((a, b) => {
    if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
    if (a.priority !== b.priority) {
      return a.priority === "blocking" ? -1 : 1;
    }
    return 0;
  });
}

export function formatQuestionsAsText(questions: ClientQuestion[]): string {
  const active = sortQuestionsByPriority(questions).filter((q) => !q.resolved);
  if (active.length === 0) {
    return "No open client questions.";
  }

  const blocking = active.filter((q) => q.priority === "blocking");
  const nonBlocking = active.filter((q) => q.priority === "non_blocking");
  const lines: string[] = ["Client Questions to Confirm", ""];

  if (blocking.length > 0) {
    lines.push("Blocking (needed before scope/quote is finalised):");
    blocking.forEach((q, idx) => {
      lines.push(`${idx + 1}. [Blocking] ${q.question}`);
      lines.push(`   Why it matters: ${q.reason}`);
    });
    lines.push("");
  }

  if (nonBlocking.length > 0) {
    lines.push("Non-blocking (can be confirmed during discovery):");
    nonBlocking.forEach((q, idx) => {
      lines.push(`${idx + 1}. [Non-blocking] ${q.question}`);
      lines.push(`   Why it matters: ${q.reason}`);
    });
  }

  return lines.join("\n").trimEnd();
}

export function categoryToSectionKey(category: BriefCategory): BriefSectionKey {
  return CATEGORY_TO_SECTION_KEY[category];
}

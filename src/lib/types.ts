export const BRIEF_CATEGORIES = [
  "deliverables",
  "pages",
  "features",
  "content",
  "constraints",
  "deadline",
  "responsibilities",
  "definition_of_done",
] as const;

export type BriefCategory = (typeof BRIEF_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<BriefCategory, string> = {
  deliverables: "Deliverables",
  pages: "Pages",
  features: "Features",
  content: "Content",
  constraints: "Constraints",
  deadline: "Deadline",
  responsibilities: "Responsibilities",
  definition_of_done: "Definition of done",
};

export const CATEGORY_DESCRIPTIONS: Record<BriefCategory, string> = {
  deliverables: "Concrete outputs or files to be handed over",
  pages: "Named screens, views, or site pages",
  features: "Functional behaviors, integrations, or interactive tools",
  content: "Copy, photography, branding, or assets and who provides them",
  constraints: "Budget, platform, accessibility, browser, legal, or tech limits",
  deadline: "Launch date, milestones, or review windows",
  responsibilities: "Who owns design, build, content, hosting, or approvals",
  definition_of_done: "How both sides agree the project is complete and accepted",
};

export const ITEM_STATUSES = ["confirmed", "unclear", "missing"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const STATUS_LABELS: Record<ItemStatus, string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing",
};

export const QUESTION_PRIORITIES = ["blocking", "non_blocking"] as const;
export type QuestionPriority = (typeof QUESTION_PRIORITIES)[number];

export const PRIORITY_LABELS: Record<QuestionPriority, string> = {
  blocking: "Blocking",
  non_blocking: "Non-blocking",
};

export type QuoteVerificationState =
  | "verified"
  | "failed"
  | "not_applicable";

export interface QuoteVerification {
  status: QuoteVerificationState;
  startIndex: number | null;
  endIndex: number | null;
  matchedText: string | null;
  reason: string | null;
}

export interface SourceDocument {
  id: string;
  label: string;
  kind: "request" | "reply";
  text: string;
  createdAt: string;
}

export interface BriefItem {
  id: string;
  category: BriefCategory;
  title: string;
  value: string;
  status: ItemStatus;
  quote: string | null;
  sourceId: string | null;
  sourceLabel: string | null;
  note: string | null;
  quoteVerification: QuoteVerification;
  manuallyEdited: boolean;
  checklistDone: boolean;
}

export interface ClientQuestion {
  id: string;
  question: string;
  priority: QuestionPriority;
  reason: string;
  relatedItemIds: string[];
  resolved: boolean;
  manuallyEdited: boolean;
}

export interface BriefDraftSections {
  projectOverview: string;
  deliverables: string;
  pages: string;
  features: string;
  content: string;
  constraints: string;
  deadline: string;
  responsibilities: string;
  definitionOfDone: string;
}

export type BriefSectionKey = keyof BriefDraftSections;

export const BRIEF_SECTION_LABELS: Record<BriefSectionKey, string> = {
  projectOverview: "Project overview",
  deliverables: "Deliverables",
  pages: "Pages",
  features: "Features",
  content: "Content",
  constraints: "Constraints",
  deadline: "Deadline",
  responsibilities: "Responsibilities",
  definitionOfDone: "Definition of done",
};

export interface BriefDraft {
  sections: BriefDraftSections;
  manuallyEditedKeys: BriefSectionKey[];
}

export interface InputAssessment {
  kind: "project_request" | "non_project" | "too_short";
  isWebsiteProject: boolean;
  message: string;
}

export type ChangeDecision = "pending" | "accepted" | "rejected";

export interface ProposedItemSnapshot {
  category: BriefCategory;
  title: string;
  value: string;
  status: ItemStatus;
  quote: string | null;
  sourceId: string | null;
  sourceLabel: string | null;
  note: string | null;
  quoteVerification: QuoteVerification;
}

export interface ProposedItemChange {
  id: string;
  kind: "update" | "add";
  targetItemId: string | null;
  before: ProposedItemSnapshot | null;
  after: ProposedItemSnapshot;
  reason: string;
  isManualTarget: boolean;
  decision: ChangeDecision;
}

export interface ProposedQuestionChange {
  id: string;
  kind: "add" | "resolve";
  targetQuestionId: string | null;
  question: string | null;
  priority: QuestionPriority | null;
  reason: string;
  relatedItemIds: string[];
  sourceId: string;
  sourceLabel: string;
  quote: string | null;
  quoteVerification: QuoteVerification;
  isManualTarget: boolean;
  decision: ChangeDecision;
}

export interface PendingReplyBatch {
  id: string;
  sourceId: string;
  sourceLabel: string;
  createdAt: string;
  summary: string;
  itemChanges: ProposedItemChange[];
  questionChanges: ProposedQuestionChange[];
}

export interface BriefSession {
  version: 1;
  createdAt: string;
  updatedAt: string;
  modelUsed: string;
  inputAssessment: InputAssessment;
  sources: SourceDocument[];
  items: BriefItem[];
  questions: ClientQuestion[];
  brief: BriefDraft;
  pendingChanges: PendingReplyBatch[];
}

export const INPUT_LIMITS = {
  MIN_CHARS: 20,
  REPLY_MIN_CHARS: 10,
  MAX_CHARS: 20000,
} as const;

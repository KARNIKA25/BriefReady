import { z } from "zod";
import {
  BRIEF_CATEGORIES,
  INPUT_LIMITS,
  ITEM_STATUSES,
  PREVIEW_SECTION_STATUSES,
  PREVIEW_SECTION_TYPES,
  QUESTION_PRIORITIES,
  SAMPLE_STYLE_PRESETS,
} from "./types";

export const analyzeInputSchema = z.object({
  text: z
    .string()
    .trim()
    .min(
      INPUT_LIMITS.MIN_CHARS,
      `Please paste at least ${INPUT_LIMITS.MIN_CHARS} characters of a client project request.`
    )
    .max(
      INPUT_LIMITS.MAX_CHARS,
      `Project request is too long (maximum ${INPUT_LIMITS.MAX_CHARS.toLocaleString()} characters). Please trim unnecessary email threads or attachments.`
    ),
  outputLanguage: z.string().max(16).optional(),
});

export const rawExtractedItemSchema = z.object({
  id: z.string().min(1).max(64),
  category: z.enum(BRIEF_CATEGORIES),
  title: z.string().min(1).max(160),
  value: z.string().min(1).max(600),
  status: z.enum(ITEM_STATUSES),
  quote: z.string().max(1000).nullable(),
  note: z.string().max(400).nullable(),
});

export const rawClientQuestionSchema = z.object({
  id: z.string().min(1).max(64),
  question: z.string().min(1).max(400),
  priority: z.enum(QUESTION_PRIORITIES),
  reason: z.string().min(1).max(240),
  relatedItemIds: z.array(z.string().min(1).max(64)).max(12),
});

export const rawContradictionSchema = z.object({
  id: z.string().min(1).max(64),
  topic: z.string().min(1).max(120),
  explanation: z.string().min(1).max(300),
  relatedItemIds: z.array(z.string().min(1).max(64)).max(12),
  quoteA: z.object({
    text: z.string().min(1).max(1000),
    sourceId: z.string().min(1).max(64),
  }),
  quoteB: z.object({
    text: z.string().min(1).max(1000),
    sourceId: z.string().min(1).max(64),
  }),
});

export type RawContradiction = z.infer<typeof rawContradictionSchema>;

export const analyzeResponseSchema = z.object({
  inputAssessment: z.object({
    kind: z.enum(["project_request", "non_project", "too_short"]),
    isWebsiteProject: z.boolean(),
    message: z.string().min(1).max(400),
  }),
  projectOverview: z.string().max(600),
  items: z.array(rawExtractedItemSchema).max(60),
  questions: z.array(rawClientQuestionSchema).max(20),
  contradictions: z.array(rawContradictionSchema).max(15).default([]),
});

export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
export type RawExtractedItem = z.infer<typeof rawExtractedItemSchema>;
export type RawClientQuestion = z.infer<typeof rawClientQuestionSchema>;

export const ANALYZE_GEMINI_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    inputAssessment: {
      type: "object",
      description:
        "Assessment of whether the pasted text is a real project request.",
      properties: {
        kind: {
          type: "string",
          enum: ["project_request", "non_project", "too_short"],
        },
        isWebsiteProject: {
          type: "boolean",
          description:
            "True if the request asks for a website, landing page, web app UI, or e-commerce storefront.",
        },
        message: {
          type: "string",
          description:
            "One concise sentence explaining the assessment or why the input cannot be briefed.",
        },
      },
      required: ["kind", "isWebsiteProject", "message"],
    },
    projectOverview: {
      type: "string",
      description:
        "1-2 sentence strictly factual summary built ONLY from confirmed explicit statements in the request. If almost nothing is confirmed, write 'To be confirmed'.",
    },
    items: {
      type: "array",
      description:
        "Extracted scope items across the 8 categories. Include Missing items for important unsettled decisions.",
      items: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Short unique slug id like item-1, item-2.",
          },
          category: {
            type: "string",
            enum: [...BRIEF_CATEGORIES],
          },
          title: {
            type: "string",
            description: "Short label for the item (2-6 words).",
          },
          value: {
            type: "string",
            description:
              "For confirmed items, ONLY what is explicitly stated. For unclear/missing items, describe the open question or ambiguity neutrally without inventing facts.",
          },
          status: {
            type: "string",
            enum: [...ITEM_STATUSES],
          },
          quote: {
            type: ["string", "null"],
            description:
              "Exact verbatim contiguous quote copied character-for-character from the source text. Required for confirmed and unclear items. Must be null for missing items.",
          },
          note: {
            type: ["string", "null"],
            description:
              "Optional short note explaining why an item is unclear or why it matters if missing.",
          },
        },
        required: ["id", "category", "title", "value", "status", "quote", "note"],
      },
    },
    questions: {
      type: "array",
      description:
        "Short prioritised list (max 12) of clear client questions, blocking first.",
      items: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Short unique id like q-1, q-2.",
          },
          question: {
            type: "string",
            description: "Specific, neutral question for the client.",
          },
          priority: {
            type: "string",
            enum: [...QUESTION_PRIORITIES],
          },
          reason: {
            type: "string",
            description: "One-line reason why this decision matters.",
          },
          relatedItemIds: {
            type: "array",
            items: { type: "string" },
            description: "IDs of items this question resolves.",
          },
        },
        required: ["id", "question", "priority", "reason", "relatedItemIds"],
      },
    },
    contradictions: {
      type: "array",
      description:
        "Any internal conflicts within the project request where two statements disagree (e.g. conflicting dates, single-page vs multi-page, no e-commerce vs cart/payment, who writes copy).",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          topic: { type: "string" },
          explanation: { type: "string" },
          relatedItemIds: { type: "array", items: { type: "string" } },
          quoteA: {
            type: "object",
            properties: {
              text: { type: "string" },
              sourceId: { type: "string" },
            },
            required: ["text", "sourceId"],
          },
          quoteB: {
            type: "object",
            properties: {
              text: { type: "string" },
              sourceId: { type: "string" },
            },
            required: ["text", "sourceId"],
          },
        },
        required: [
          "id",
          "topic",
          "explanation",
          "relatedItemIds",
          "quoteA",
          "quoteB",
        ],
      },
    },
  },
  required: [
    "inputAssessment",
    "projectOverview",
    "items",
    "questions",
    "contradictions",
  ],
};

// --- Step 3: Client reply loop schemas ---

export const sourceDocumentInputSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().min(1).max(120),
  kind: z.enum(["request", "reply"]),
  text: z.string().min(1).max(INPUT_LIMITS.MAX_CHARS),
  createdAt: z.string().min(1).max(64),
});

export const briefItemContextSchema = z.object({
  id: z.string().min(1).max(64),
  category: z.enum(BRIEF_CATEGORIES),
  title: z.string().min(1).max(200),
  value: z.string().min(1).max(1000),
  status: z.enum(ITEM_STATUSES),
  quote: z.string().max(1200).nullable(),
  sourceLabel: z.string().max(120).nullable(),
  manuallyEdited: z.boolean(),
});

export const clientQuestionContextSchema = z.object({
  id: z.string().min(1).max(64),
  question: z.string().min(1).max(500),
  priority: z.enum(QUESTION_PRIORITIES),
  resolved: z.boolean(),
});

export const replyInputSchema = z.object({
  replyText: z
    .string()
    .trim()
    .min(
      INPUT_LIMITS.REPLY_MIN_CHARS,
      `Please paste at least ${INPUT_LIMITS.REPLY_MIN_CHARS} characters of the client's reply.`
    )
    .max(
      INPUT_LIMITS.MAX_CHARS,
      `Client reply is too long (maximum ${INPUT_LIMITS.MAX_CHARS.toLocaleString()} characters).`
    ),
  sources: z.array(sourceDocumentInputSchema).min(1).max(20),
  items: z.array(briefItemContextSchema).max(100),
  questions: z.array(clientQuestionContextSchema).max(50),
  outputLanguage: z.string().max(16).optional(),
});

export const rawReplyItemChangeSchema = z.object({
  kind: z.enum(["update", "add"]),
  targetItemId: z.string().max(64).nullable(),
  category: z.enum(BRIEF_CATEGORIES),
  title: z.string().min(1).max(160),
  value: z.string().min(1).max(600),
  status: z.enum(ITEM_STATUSES),
  quote: z.string().max(1000).nullable(),
  note: z.string().max(400).nullable(),
  reason: z.string().min(1).max(300),
});

export const rawReplyQuestionChangeSchema = z.object({
  kind: z.enum(["add", "resolve"]),
  targetQuestionId: z.string().max(64).nullable(),
  question: z.string().max(400).nullable(),
  priority: z.enum(QUESTION_PRIORITIES).nullable(),
  reason: z.string().min(1).max(240),
  relatedItemIds: z.array(z.string().min(1).max(64)).max(12),
  quote: z.string().max(1000).nullable(),
});

export const replyResponseSchema = z.object({
  summary: z.string().min(1).max(400),
  itemChanges: z.array(rawReplyItemChangeSchema).max(30),
  questionChanges: z.array(rawReplyQuestionChangeSchema).max(15),
  contradictions: z.array(rawContradictionSchema).max(15).default([]),
});

export type ReplyResponse = z.infer<typeof replyResponseSchema>;

export const REPLY_GEMINI_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description:
        "One short neutral sentence summarizing what the new client reply settles or leaves open.",
    },
    itemChanges: {
      type: "array",
      description:
        "Only items updated or newly introduced by the NEW client reply.",
      items: {
        type: "object",
        properties: {
          kind: { type: "string", enum: ["update", "add"] },
          targetItemId: {
            type: ["string", "null"],
            description:
              "ID of the existing item to update when kind='update'; null when kind='add'.",
          },
          category: { type: "string", enum: [...BRIEF_CATEGORIES] },
          title: { type: "string" },
          value: { type: "string" },
          status: { type: "string", enum: [...ITEM_STATUSES] },
          quote: {
            type: ["string", "null"],
            description:
              "EXACT verbatim contiguous quote copied character-for-character from <new_client_reply_data>. Required for confirmed/unclear; null for missing.",
          },
          note: { type: ["string", "null"] },
          reason: {
            type: "string",
            description: "One-line explanation of what changed based on the reply.",
          },
        },
        required: [
          "kind",
          "targetItemId",
          "category",
          "title",
          "value",
          "status",
          "quote",
          "note",
          "reason",
        ],
      },
    },
    questionChanges: {
      type: "array",
      description:
        "Questions answered by the new reply (kind='resolve') or new follow-up questions raised by the reply (kind='add').",
      items: {
        type: "object",
        properties: {
          kind: { type: "string", enum: ["add", "resolve"] },
          targetQuestionId: {
            type: ["string", "null"],
            description: "Existing question id for kind='resolve', else null.",
          },
          question: {
            type: ["string", "null"],
            description: "Question text when kind='add', else null.",
          },
          priority: {
            type: ["string", "null"],
            enum: ["blocking", "non_blocking", null],
          },
          reason: { type: "string" },
          relatedItemIds: {
            type: "array",
            items: { type: "string" },
          },
          quote: {
            type: ["string", "null"],
            description:
              "Exact quote from <new_client_reply_data> that answers the question (for resolve) or raises it (optional for add).",
          },
        },
        required: [
          "kind",
          "targetQuestionId",
          "question",
          "priority",
          "reason",
          "relatedItemIds",
          "quote",
        ],
      },
    },
    contradictions: {
      type: "array",
      description:
        "Conflicts between earlier sources and the new client reply, or within the new client reply itself.",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          topic: { type: "string" },
          explanation: { type: "string" },
          relatedItemIds: { type: "array", items: { type: "string" } },
          quoteA: {
            type: "object",
            properties: {
              text: { type: "string" },
              sourceId: { type: "string" },
            },
            required: ["text", "sourceId"],
          },
          quoteB: {
            type: "object",
            properties: {
              text: { type: "string" },
              sourceId: { type: "string" },
            },
            required: ["text", "sourceId"],
          },
        },
        required: [
          "id",
          "topic",
          "explanation",
          "relatedItemIds",
          "quoteA",
          "quoteB",
        ],
      },
    },
  },
  required: ["summary", "itemChanges", "questionChanges", "contradictions"],
};

// --- Step 4: Draft layout preview schemas ---

export const previewInputSchema = z.object({
  isWebsiteProject: z.boolean(),
  sources: z.array(sourceDocumentInputSchema).min(1).max(20),
  items: z.array(briefItemContextSchema).max(100),
  outputLanguage: z.string().max(16).optional(),
});

export const rawPreviewFieldSchema = z.object({
  label: z.string().min(1).max(100),
  isConfirmed: z.boolean(),
  confirmedText: z.string().max(240).nullable(),
});

export const rawPreviewSectionSchema = z.object({
  id: z.string().min(1).max(64),
  type: z.enum(PREVIEW_SECTION_TYPES),
  label: z.string().min(1).max(100),
  status: z.enum(PREVIEW_SECTION_STATUSES),
  quote: z.string().max(1000).nullable(),
  sourceId: z.string().max(64).nullable(),
  relatedItemIds: z.array(z.string().min(1).max(64)).max(12),
  fields: z.array(rawPreviewFieldSchema).max(8),
});

export const rawPreviewPageSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(80),
  route: z.string().min(1).max(80),
  sections: z.array(rawPreviewSectionSchema).max(14),
});

export const previewResponseSchema = z.object({
  canPreview: z.boolean(),
  reasonIfNoPreview: z.string().max(400).nullable(),
  pages: z.array(rawPreviewPageSchema).max(8),
});

export type PreviewResponse = z.infer<typeof previewResponseSchema>;

export const PREVIEW_GEMINI_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    canPreview: {
      type: "boolean",
      description:
        "False if this is not a website/web UI request or if there is too little information to sketch pages without guessing.",
    },
    reasonIfNoPreview: {
      type: ["string", "null"],
      description:
        "Clear 1-2 sentence explanation if canPreview is false; otherwise null.",
    },
    pages: {
      type: "array",
      description:
        "Likely screens/pages built strictly from the brief. Empty if canPreview is false.",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          route: { type: "string" },
          sections: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                type: {
                  type: "string",
                  enum: [...PREVIEW_SECTION_TYPES],
                },
                label: {
                  type: "string",
                  description:
                    "Short neutral structural label (e.g., 'Hero intro', 'Shop catalog grid', 'Workshop inquiry form'). No invented brand names or marketing copy.",
                },
                status: {
                  type: "string",
                  enum: [...PREVIEW_SECTION_STATUSES],
                },
                quote: {
                  type: ["string", "null"],
                  description:
                    "EXACT verbatim contiguous quote from the matching source document for confirmed (and unclear if quoted) sections; null for suggested sections.",
                },
                sourceId: {
                  type: ["string", "null"],
                  description: "Source ID where the quote appears, e.g. 'request' or 'reply-1'.",
                },
                relatedItemIds: {
                  type: "array",
                  items: { type: "string" },
                },
                fields: {
                  type: "array",
                  description:
                    "Generic content slots inside this section (e.g. 'Headline', 'Hero image', 'Price', 'CTA label'). Leave confirmedText=null and isConfirmed=false for any missing content.",
                  items: {
                    type: "object",
                    properties: {
                      label: { type: "string" },
                      isConfirmed: { type: "boolean" },
                      confirmedText: { type: ["string", "null"] },
                    },
                    required: ["label", "isConfirmed", "confirmedText"],
                  },
                },
              },
              required: [
                "id",
                "type",
                "label",
                "status",
                "quote",
                "sourceId",
                "relatedItemIds",
                "fields",
              ],
            },
          },
        },
        required: ["id", "name", "route", "sections"],
      },
    },
  },
  required: ["canPreview", "reasonIfNoPreview", "pages"],
};

// --- Sample output schemas (interactive draft example of client request) ---

export const sampleOutputInputSchema = z.object({
  isWebsiteProject: z.boolean(),
  sources: z.array(sourceDocumentInputSchema).min(1).max(20),
  items: z.array(briefItemContextSchema).max(100),
  outputLanguage: z.string().max(16).optional(),
});

export const sampleCardItemSchema = z.object({
  title: z.string().min(1).max(120),
  subtitle: z.string().max(120).nullable(),
  meta: z.string().max(80).nullable(),
  description: z.string().max(260).nullable(),
  isPlaceholder: z.boolean(),
});

export const sampleWebsiteSectionSchema = z.object({
  id: z.string().min(1).max(64),
  type: z.enum(PREVIEW_SECTION_TYPES),
  heading: z.string().min(1).max(140),
  subheading: z.string().max(260).nullable(),
  body: z.string().max(500).nullable(),
  ctaLabel: z.string().max(60).nullable(),
  isPlaceholder: z.boolean(),
  cards: z.array(sampleCardItemSchema).max(8),
});

export const sampleWebsitePageSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(60),
  route: z.string().min(1).max(60),
  sections: z.array(sampleWebsiteSectionSchema).max(10),
});

export const sampleDocumentSectionSchema = z.object({
  id: z.string().min(1).max(64),
  heading: z.string().min(1).max(120),
  contentType: z.enum(["prose", "bullets", "checklist", "table", "code_outline"]),
  isPlaceholder: z.boolean(),
  body: z.string().max(900).nullable(),
  items: z.array(z.string().max(240)).max(12),
  rows: z
    .array(
      z.object({
        col1: z.string().max(120),
        col2: z.string().max(200),
        col3: z.string().max(140).nullable(),
      })
    )
    .max(12),
});

export const sampleOutputResponseSchema = z.object({
  kind: z.enum(["website", "document"]),
  title: z.string().min(1).max(120),
  brandName: z.string().min(1).max(80),
  summary: z.string().min(1).max(320),
  stylePreset: z.enum(SAMPLE_STYLE_PRESETS),
  assumptionsMade: z.array(z.string().min(1).max(200)).max(10),
  websitePages: z.array(sampleWebsitePageSchema).max(6),
  documentSections: z.array(sampleDocumentSectionSchema).max(10),
});

export type SampleOutputResponse = z.infer<typeof sampleOutputResponseSchema>;

export const SAMPLE_OUTPUT_GEMINI_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    kind: {
      type: "string",
      enum: ["website", "document"],
      description:
        "Use 'website' for websites/landing pages/storefronts/web UIs; otherwise 'document' for non-website deliverables.",
    },
    title: { type: "string" },
    brandName: {
      type: "string",
      description:
        "Use the exact client/business name from the request if stated; otherwise '[Client Brand Name]'.",
    },
    summary: { type: "string" },
    stylePreset: {
      type: "string",
      enum: [...SAMPLE_STYLE_PRESETS],
    },
    assumptionsMade: {
      type: "array",
      description:
        "Concise list of every illustrative placeholder choice made where the brief was unclear or missing.",
      items: { type: "string" },
    },
    websitePages: {
      type: "array",
      description:
        "Populate up to 5 pages when kind='website' (empty array when kind='document'). Include realistic sample copy/cards grounded in the client request, marking invented details isPlaceholder=true.",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          route: { type: "string" },
          sections: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                type: { type: "string", enum: [...PREVIEW_SECTION_TYPES] },
                heading: { type: "string" },
                subheading: { type: ["string", "null"] },
                body: { type: ["string", "null"] },
                ctaLabel: { type: ["string", "null"] },
                isPlaceholder: { type: "boolean" },
                cards: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      subtitle: { type: ["string", "null"] },
                      meta: { type: ["string", "null"] },
                      description: { type: ["string", "null"] },
                      isPlaceholder: { type: "boolean" },
                    },
                    required: [
                      "title",
                      "subtitle",
                      "meta",
                      "description",
                      "isPlaceholder",
                    ],
                  },
                },
              },
              required: [
                "id",
                "type",
                "heading",
                "subheading",
                "body",
                "ctaLabel",
                "isPlaceholder",
                "cards",
              ],
            },
          },
        },
        required: ["id", "name", "route", "sections"],
      },
    },
    documentSections: {
      type: "array",
      description:
        "Populate when kind='document' (empty array when kind='website'). Provide a concrete sample deliverable outline/copy/table/spec.",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          heading: { type: "string" },
          contentType: {
            type: "string",
            enum: ["prose", "bullets", "checklist", "table", "code_outline"],
          },
          isPlaceholder: { type: "boolean" },
          body: { type: ["string", "null"] },
          items: { type: "array", items: { type: "string" } },
          rows: {
            type: "array",
            items: {
              type: "object",
              properties: {
                col1: { type: "string" },
                col2: { type: "string" },
                col3: { type: ["string", "null"] },
              },
              required: ["col1", "col2", "col3"],
            },
          },
        },
        required: [
          "id",
          "heading",
          "contentType",
          "isPlaceholder",
          "body",
          "items",
          "rows",
        ],
      },
    },
  },
  required: [
    "kind",
    "title",
    "brandName",
    "summary",
    "stylePreset",
    "assumptionsMade",
    "websitePages",
    "documentSections",
  ],
};

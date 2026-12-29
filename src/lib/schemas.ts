import { z } from "zod";
import {
  BRIEF_CATEGORIES,
  INPUT_LIMITS,
  ITEM_STATUSES,
  QUESTION_PRIORITIES,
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

export const analyzeResponseSchema = z.object({
  inputAssessment: z.object({
    kind: z.enum(["project_request", "non_project", "too_short"]),
    isWebsiteProject: z.boolean(),
    message: z.string().min(1).max(400),
  }),
  projectOverview: z.string().max(600),
  items: z.array(rawExtractedItemSchema).max(60),
  questions: z.array(rawClientQuestionSchema).max(20),
});

export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
export type RawExtractedItem = z.infer<typeof rawExtractedItemSchema>;
export type RawClientQuestion = z.infer<typeof rawClientQuestionSchema>;

/**
 * Gemini-compatible JSON Schema (subset supported by response_format.schema).
 * Note: minLength/maxLength/maxItems hints that Gemini ignores or rejects are
 * enforced by Zod after parsing instead of here.
 */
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
  },
  required: ["inputAssessment", "projectOverview", "items", "questions"],
};

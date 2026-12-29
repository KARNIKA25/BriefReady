import { NextResponse } from "next/server";
import { buildVerifiedContradictions } from "@/lib/contradictions";
import {
  callStructuredLlm,
  LlmConfigError,
  LlmProviderError,
  LlmStructuredOutputError,
} from "@/lib/llm/client";
import {
  buildReplyUserPrompt,
  REPLY_SYSTEM_INSTRUCTION,
} from "@/lib/llm/prompts";
import { buildPendingReplyBatch } from "@/lib/reply-merge";
import {
  REPLY_GEMINI_JSON_SCHEMA,
  replyInputSchema,
  replyResponseSchema,
} from "@/lib/schemas";
import type { BriefItem, ClientQuestion, SourceDocument } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "Invalid request body. Expected JSON.",
        code: "BAD_REQUEST",
        retryable: false,
      },
      { status: 400 }
    );
  }

  const parsedInput = replyInputSchema.safeParse(body);
  if (!parsedInput.success) {
    const firstIssue = parsedInput.error.issues[0]?.message ?? "Invalid reply input.";
    return NextResponse.json(
      { error: firstIssue, code: "VALIDATION_ERROR", retryable: false },
      { status: 400 }
    );
  }

  const { replyText, sources, items, questions, outputLanguage } = parsedInput.data;
  const replyCount = sources.filter((s) => s.kind === "reply").length + 1;
  const now = new Date().toISOString();
  const replySource: SourceDocument = {
    id: `reply-${replyCount}`,
    label: `Client reply #${replyCount}`,
    kind: "reply",
    text: replyText,
    createdAt: now,
  };

  try {
    const result = await callStructuredLlm({
      systemInstruction: REPLY_SYSTEM_INSTRUCTION,
      userPrompt: buildReplyUserPrompt({
        previousSources: sources,
        items: items.map((i) => ({
          id: i.id,
          category: i.category,
          title: i.title,
          value: i.value,
          status: i.status,
        })),
        questions,
        newReplyId: replySource.id,
        newReplyLabel: replySource.label,
        newReplyText: replySource.text,
        outputLanguage,
      }),
      jsonSchema: REPLY_GEMINI_JSON_SCHEMA,
      zodSchema: replyResponseSchema,
    });

    const hydratedItems: BriefItem[] = items.map((i) => ({
      ...i,
      sourceId: null,
      note: null,
      quoteVerification: {
        status: "not_applicable",
        startIndex: null,
        endIndex: null,
        matchedText: null,
        reason: null,
      },
      checklistDone: false,
    }));

    const hydratedQuestions: ClientQuestion[] = questions.map((q) => ({
      ...q,
      reason: "",
      relatedItemIds: [],
      manuallyEdited: false,
    }));

    const batch = buildPendingReplyBatch({
      replySource,
      existingItems: hydratedItems,
      existingQuestions: hydratedQuestions,
      response: result.data,
    });

    const contradictions = buildVerifiedContradictions(
      result.data.contradictions,
      [...sources, replySource],
      `conflict-${replySource.id}`
    );

    return NextResponse.json({
      source: replySource,
      batch,
      contradictions,
      modelUsed: result.model,
    });
  } catch (err) {
    if (err instanceof LlmConfigError) {
      return NextResponse.json(
        { error: err.message, code: err.code, retryable: err.retryable },
        { status: 503 }
      );
    }
    if (err instanceof LlmStructuredOutputError) {
      return NextResponse.json(
        { error: err.message, code: err.code, retryable: err.retryable },
        { status: 502 }
      );
    }
    if (err instanceof LlmProviderError) {
      return NextResponse.json(
        { error: err.message, code: err.code, retryable: err.retryable },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        error: "An unexpected server error occurred while processing the reply.",
        code: "INTERNAL_ERROR",
        retryable: true,
      },
      { status: 500 }
    );
  }
}

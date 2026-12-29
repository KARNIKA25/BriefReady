import { NextResponse } from "next/server";
import {
  callStructuredLlm,
  LlmConfigError,
  LlmProviderError,
  LlmStructuredOutputError,
} from "@/lib/llm/client";
import {
  buildPreviewUserPrompt,
  PREVIEW_SYSTEM_INSTRUCTION,
} from "@/lib/llm/prompts";
import {
  buildVerifiedPreview,
  hasEnoughInfoForPreview,
} from "@/lib/preview-sync";
import {
  PREVIEW_GEMINI_JSON_SCHEMA,
  previewInputSchema,
  previewResponseSchema,
} from "@/lib/schemas";
import type { BriefItem } from "@/lib/types";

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

  const parsedInput = previewInputSchema.safeParse(body);
  if (!parsedInput.success) {
    const firstIssue =
      parsedInput.error.issues[0]?.message ?? "Invalid preview input.";
    return NextResponse.json(
      { error: firstIssue, code: "VALIDATION_ERROR", retryable: false },
      { status: 400 }
    );
  }

  const { isWebsiteProject, sources, items, outputLanguage } = parsedInput.data;
  const briefFingerprint =
    typeof (body as { briefFingerprint?: unknown }).briefFingerprint === "string"
      ? (body as { briefFingerprint: string }).briefFingerprint
      : "bf-server";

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

  const eligibility = hasEnoughInfoForPreview(isWebsiteProject, hydratedItems);
  if (!eligibility.ok) {
    return NextResponse.json({
      preview: {
        canPreview: false,
        reasonIfNoPreview: eligibility.reason,
        pages: [],
        generatedAt: new Date().toISOString(),
        briefFingerprint,
      },
    });
  }

  try {
    const result = await callStructuredLlm({
      systemInstruction: PREVIEW_SYSTEM_INSTRUCTION,
      userPrompt: buildPreviewUserPrompt({ sources, items, outputLanguage }),
      jsonSchema: PREVIEW_GEMINI_JSON_SCHEMA,
      zodSchema: previewResponseSchema,
    });

    const preview = buildVerifiedPreview({
      response: result.data,
      sources,
      briefFingerprint,
    });

    return NextResponse.json({ preview, modelUsed: result.model });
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
        error: "An unexpected server error occurred while building the preview.",
        code: "INTERNAL_ERROR",
        retryable: true,
      },
      { status: 500 }
    );
  }
}

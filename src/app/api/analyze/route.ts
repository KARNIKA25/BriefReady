import { NextResponse } from "next/server";
import { generateBriefSections } from "@/lib/brief-builder";
import {
  buildVerifiedContradictions,
  enforceContradictionsOnItemsAndQuestions,
} from "@/lib/contradictions";
import {
  callStructuredLlm,
  LlmConfigError,
  LlmProviderError,
  LlmStructuredOutputError,
} from "@/lib/llm/client";
import {
  ANALYZE_SYSTEM_INSTRUCTION,
  buildAnalyzeUserPrompt,
} from "@/lib/llm/prompts";
import { verifyItemsAgainstSources } from "@/lib/quote-verifier";
import {
  ANALYZE_GEMINI_JSON_SCHEMA,
  analyzeInputSchema,
  analyzeResponseSchema,
} from "@/lib/schemas";
import type {
  BriefItem,
  BriefSession,
  ClientQuestion,
  SourceDocument,
} from "@/lib/types";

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

  const parsedInput = analyzeInputSchema.safeParse(body);
  if (!parsedInput.success) {
    const firstIssue = parsedInput.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json(
      { error: firstIssue, code: "VALIDATION_ERROR", retryable: false },
      { status: 400 }
    );
  }

  const requestText = parsedInput.data.text;
  const outputLanguage = parsedInput.data.outputLanguage;

  try {
    const result = await callStructuredLlm({
      systemInstruction: ANALYZE_SYSTEM_INSTRUCTION,
      userPrompt: buildAnalyzeUserPrompt(requestText, outputLanguage),
      jsonSchema: ANALYZE_GEMINI_JSON_SCHEMA,
      zodSchema: analyzeResponseSchema,
    });

    const now = new Date().toISOString();
    const requestSource: SourceDocument = {
      id: "request",
      label: "Original request",
      kind: "request",
      text: requestText,
      createdAt: now,
    };

    const rawItems: BriefItem[] = result.data.items.map((raw, idx) => {
      const id = raw.id.trim() || `item-${idx + 1}`;
      const isMissing = raw.status === "missing";
      const cleanQuote = isMissing ? null : raw.quote?.trim() || null;

      return {
        id,
        category: raw.category,
        title: raw.title.trim(),
        value: raw.value.trim(),
        status: raw.status,
        quote: cleanQuote,
        sourceId: isMissing ? null : requestSource.id,
        sourceLabel: isMissing ? null : requestSource.label,
        note: raw.note?.trim() || null,
        quoteVerification: {
          status: "not_applicable",
          startIndex: null,
          endIndex: null,
          matchedText: null,
          reason: null,
        },
        manuallyEdited: false,
        checklistDone: false,
      };
    });

    // Deterministic code-side quote verification; failed quotes downgrade to Unclear.
    const verifiedItems = verifyItemsAgainstSources(rawItems, [requestSource]);

    const rawQuestions: ClientQuestion[] = result.data.questions.map(
      (raw, idx) => ({
        id: raw.id.trim() || `q-${idx + 1}`,
        question: raw.question.trim(),
        priority: raw.priority,
        reason: raw.reason.trim(),
        relatedItemIds: raw.relatedItemIds,
        resolved: false,
        manuallyEdited: false,
      })
    );

    // Verify both sides of every contradiction; force conflicted items to Unclear
    // and ensure a Blocking client question exists for each conflict.
    const verifiedContradictions = buildVerifiedContradictions(
      result.data.contradictions,
      [requestSource],
      "conflict-req"
    );
    const enforced = enforceContradictionsOnItemsAndQuestions(
      verifiedItems,
      rawQuestions,
      verifiedContradictions
    );

    const session: BriefSession = {
      version: 1,
      createdAt: now,
      updatedAt: now,
      modelUsed: result.model,
      inputAssessment: result.data.inputAssessment,
      sources: [requestSource],
      items: enforced.items,
      questions: enforced.questions,
      brief: {
        // Brief is built AFTER quote verification and contradiction enforcement
        // so downgraded/conflicted items read "To be confirmed".
        sections: generateBriefSections(
          enforced.items,
          result.data.projectOverview
        ),
        manuallyEditedKeys: [],
      },
      pendingChanges: [],
      preview: null,
      contradictions: enforced.contradictions,
      sampleOutput: null,
      mockupImage: null,
    };

    return NextResponse.json({ session });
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
        error: "An unexpected server error occurred while analyzing the request.",
        code: "INTERNAL_ERROR",
        retryable: true,
      },
      { status: 500 }
    );
  }
}

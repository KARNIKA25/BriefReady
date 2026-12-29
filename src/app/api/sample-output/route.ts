import { NextResponse } from "next/server";
import {
  callStructuredLlm,
  LlmConfigError,
  LlmProviderError,
  LlmStructuredOutputError,
} from "@/lib/llm/client";
import {
  buildSampleOutputUserPrompt,
  SAMPLE_OUTPUT_SYSTEM_INSTRUCTION,
} from "@/lib/llm/prompts";
import {
  SAMPLE_OUTPUT_GEMINI_JSON_SCHEMA,
  sampleOutputInputSchema,
  sampleOutputResponseSchema,
} from "@/lib/schemas";
import type { SampleOutput } from "@/lib/types";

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

  const parsedInput = sampleOutputInputSchema.safeParse(body);
  if (!parsedInput.success) {
    const firstIssue =
      parsedInput.error.issues[0]?.message ?? "Invalid sample output request.";
    return NextResponse.json(
      { error: firstIssue, code: "VALIDATION_ERROR", retryable: false },
      { status: 400 }
    );
  }

  const { isWebsiteProject, sources, items, outputLanguage } = parsedInput.data;
  const briefFingerprint =
    typeof (body as { briefFingerprint?: unknown }).briefFingerprint === "string"
      ? (body as { briefFingerprint: string }).briefFingerprint
      : "bf-sample";

  try {
    const result = await callStructuredLlm({
      systemInstruction: SAMPLE_OUTPUT_SYSTEM_INSTRUCTION,
      userPrompt: buildSampleOutputUserPrompt({
        isWebsiteProject,
        sources,
        items: items.map((i) => ({
          id: i.id,
          category: i.category,
          title: i.title,
          value: i.value,
          status: i.status,
          quote: i.quote,
        })),
        outputLanguage,
      }),
      jsonSchema: SAMPLE_OUTPUT_GEMINI_JSON_SCHEMA,
      zodSchema: sampleOutputResponseSchema,
    });

    const sampleOutput: SampleOutput = {
      ...result.data,
      generatedAt: new Date().toISOString(),
      briefFingerprint,
    };

    return NextResponse.json({ sampleOutput, modelUsed: result.model });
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
        error: "An unexpected server error occurred while generating the sample output.",
        code: "INTERNAL_ERROR",
        retryable: true,
      },
      { status: 500 }
    );
  }
}

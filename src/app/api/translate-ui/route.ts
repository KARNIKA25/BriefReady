import { NextResponse } from "next/server";
import { z } from "zod";
import { getLanguage } from "@/lib/i18n/languages";
import { EN_MESSAGES, UI_MESSAGE_KEYS, type UiMessages } from "@/lib/i18n/messages";
import {
  callStructuredLlm,
  LlmConfigError,
  LlmProviderError,
  LlmStructuredOutputError,
} from "@/lib/llm/client";

export const runtime = "nodejs";
export const maxDuration = 60;

const inputSchema = z.object({
  targetLanguage: z.string().min(2).max(16),
});

const shape: Record<string, z.ZodString> = {};
const props: Record<string, { type: string }> = {};
for (const key of UI_MESSAGE_KEYS) {
  shape[key] = z.string().min(1).max(600);
  props[key] = { type: "string" };
}

const translatedSchema = z.object(shape);
const GEMINI_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: props,
  required: [...UI_MESSAGE_KEYS],
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body.", code: "BAD_REQUEST" },
      { status: 400 }
    );
  }

  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid target language.", code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  const lang = getLanguage(parsed.data.targetLanguage);
  if (lang.code === "en") {
    return NextResponse.json({ messages: EN_MESSAGES });
  }

  try {
    const result = await callStructuredLlm({
      systemInstruction: `Translate this web application's UI strings accurately and naturally into ${lang.name} (${lang.nativeName}, BCP-47: ${lang.code}). Preserve product names ("BriefReady", "Google Gemini API", "React", "localStorage") and quote marks where appropriate. Return ONLY valid JSON with all exact keys.`,
      userPrompt: JSON.stringify(EN_MESSAGES, null, 2),
      jsonSchema: GEMINI_SCHEMA,
      zodSchema: translatedSchema,
    });

    return NextResponse.json({
      language: lang.code,
      messages: result.data as unknown as UiMessages,
    });
  } catch (err) {
    if (err instanceof LlmConfigError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: 503 });
    }
    if (err instanceof LlmStructuredOutputError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: 502 });
    }
    if (err instanceof LlmProviderError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Could not translate interface right now.", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

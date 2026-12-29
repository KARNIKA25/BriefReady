import type {
  BriefItem,
  QuoteVerification,
  SourceDocument,
} from "./types";

const SINGLE_QUOTE_PATTERN = /[\u2018\u2019\u201A\u201B]/;
const DOUBLE_QUOTE_PATTERN = /[\u201C\u201D\u201E\u201F]/;
const WHITESPACE_PATTERN = /\s/;

interface NormalizedTextMap {
  normalized: string;
  /** Original inclusive start index for each normalized code unit. */
  origStart: number[];
  /** Original exclusive end index for each normalized code unit. */
  origEnd: number[];
}

/**
 * Normalizes text by ignoring ONLY differences in:
 * 1. case (toLowerCase)
 * 2. spacing (collapsing runs of whitespace to a single ASCII space, trimmed)
 * 3. quote-mark style (curly/typographic single and double quotes -> ASCII)
 *
 * Punctuation, spelling, symbols, ellipses, and word order are preserved.
 */
export function normalizeTextWithMap(text: string): NormalizedTextMap {
  const chars: string[] = [];
  const origStart: number[] = [];
  const origEnd: number[] = [];

  let lastWasSpace = true; // true at start so leading whitespace is trimmed

  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);

    if (WHITESPACE_PATTERN.test(ch)) {
      if (!lastWasSpace) {
        chars.push(" ");
        origStart.push(i);
        origEnd.push(i + 1);
        lastWasSpace = true;
      } else if (origEnd.length > 0 && chars[chars.length - 1] === " ") {
        origEnd[origEnd.length - 1] = i + 1;
      }
      continue;
    }

    lastWasSpace = false;

    let mapped = ch;
    if (SINGLE_QUOTE_PATTERN.test(ch)) {
      mapped = "'";
    } else if (DOUBLE_QUOTE_PATTERN.test(ch)) {
      mapped = '"';
    } else {
      mapped = ch.toLowerCase();
    }

    for (let j = 0; j < mapped.length; j++) {
      chars.push(mapped.charAt(j));
      origStart.push(i);
      origEnd.push(i + 1);
    }
  }

  // Trim trailing collapsed space
  while (chars.length > 0 && chars[chars.length - 1] === " ") {
    chars.pop();
    origStart.pop();
    origEnd.pop();
  }

  return {
    normalized: chars.join(""),
    origStart,
    origEnd,
  };
}

export function normalizeQuoteText(text: string): string {
  return normalizeTextWithMap(text).normalized;
}

/**
 * Verifies in deterministic code that a quote appears verbatim in its source
 * text, ignoring only case, spacing, and quote-mark style.
 */
export function verifyQuote(
  quote: string | null | undefined,
  sourceText: string
): QuoteVerification {
  if (typeof quote !== "string" || quote.trim().length === 0) {
    return {
      status: "failed",
      startIndex: null,
      endIndex: null,
      matchedText: null,
      reason: "Quote is missing or blank.",
    };
  }

  const normQuote = normalizeQuoteText(quote);
  if (normQuote.length === 0) {
    return {
      status: "failed",
      startIndex: null,
      endIndex: null,
      matchedText: null,
      reason: "Quote contains only whitespace.",
    };
  }

  const sourceMap = normalizeTextWithMap(sourceText);
  const matchIdx = sourceMap.normalized.indexOf(normQuote);

  if (matchIdx === -1) {
    return {
      status: "failed",
      startIndex: null,
      endIndex: null,
      matchedText: null,
      reason:
        "Quote was not found verbatim in the source text (only case, spacing, and quote-mark style differences are ignored).",
    };
  }

  const startIndex = sourceMap.origStart[matchIdx] ?? null;
  const endIndex = sourceMap.origEnd[matchIdx + normQuote.length - 1] ?? null;

  if (startIndex === null || endIndex === null || endIndex < startIndex) {
    return {
      status: "failed",
      startIndex: null,
      endIndex: null,
      matchedText: null,
      reason: "Could not map quote back to a valid span in the source text.",
    };
  }

  return {
    status: "verified",
    startIndex,
    endIndex,
    matchedText: sourceText.slice(startIndex, endIndex),
    reason: null,
  };
}

/**
 * Applies quote verification to a single extracted item.
 * - Missing items always have quote=null and status='not_applicable'.
 * - Confirmed items whose quote fails verification are downgraded to 'unclear'
 *   and flagged for review (quoteVerification.status='failed').
 * - Unclear items whose quote fails verification stay 'unclear' and are flagged.
 */
export function verifyItemAgainstSources(
  item: BriefItem,
  sources: SourceDocument[]
): BriefItem {
  if (item.status === "missing") {
    return {
      ...item,
      quote: null,
      sourceId: null,
      sourceLabel: null,
      quoteVerification: {
        status: "not_applicable",
        startIndex: null,
        endIndex: null,
        matchedText: null,
        reason: null,
      },
    };
  }

  const targetSourceId = item.sourceId ?? sources[0]?.id ?? "request";
  const source = sources.find((s) => s.id === targetSourceId);

  if (!source) {
    return {
      ...item,
      status: "unclear",
      quoteVerification: {
        status: "failed",
        startIndex: null,
        endIndex: null,
        matchedText: null,
        reason: `Referenced source "${targetSourceId}" was not found.`,
      },
    };
  }

  const verification = verifyQuote(item.quote, source.text);
  if (verification.status === "verified") {
    return {
      ...item,
      sourceId: source.id,
      sourceLabel: source.label,
      quoteVerification: verification,
    };
  }

  return {
    ...item,
    status: "unclear",
    sourceId: source.id,
    sourceLabel: source.label,
    quoteVerification: verification,
  };
}

export function verifyItemsAgainstSources(
  items: BriefItem[],
  sources: SourceDocument[]
): BriefItem[] {
  return items.map((item) => verifyItemAgainstSources(item, sources));
}

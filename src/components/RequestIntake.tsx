"use client";

import { AlertCircle, ArrowRight, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { SAMPLE_REQUESTS, type SampleRequest } from "@/lib/samples";
import { INPUT_LIMITS } from "@/lib/types";
import { PrivacyNotice } from "./PrivacyNotice";

interface RequestIntakeProps {
  initialText?: string;
  isLoading: boolean;
  error: string | null;
  onSubmit: (text: string) => void;
  onRetry?: () => void;
}

export function RequestIntake({
  initialText = "",
  isLoading,
  error,
  onSubmit,
  onRetry,
}: RequestIntakeProps) {
  const [text, setText] = useState(initialText);
  const [localError, setLocalError] = useState<string | null>(null);

  const trimmedLength = text.trim().length;
  const tooLong = text.length > INPUT_LIMITS.MAX_CHARS;
  const displayError = localError ?? error;

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      setLocalError("Please paste a client project request before analyzing.");
      return;
    }
    if (trimmed.length < INPUT_LIMITS.MIN_CHARS) {
      setLocalError(
        `That input is very short (${trimmed.length} characters). Paste at least ${INPUT_LIMITS.MIN_CHARS} characters so BriefReady can extract real requirements.`
      );
      return;
    }
    if (text.length > INPUT_LIMITS.MAX_CHARS) {
      setLocalError(
        `Please shorten the text to ${INPUT_LIMITS.MAX_CHARS.toLocaleString()} characters or fewer.`
      );
      return;
    }
    setLocalError(null);
    onSubmit(trimmed);
  }

  function handleLoadSample(sample: SampleRequest) {
    setText(sample.text);
    setLocalError(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
      <section aria-labelledby="intake-heading" className="flex flex-col gap-3">
        <p className="m-0 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
          Evidence-first project scoping
        </p>
        <h1
          id="intake-heading"
          className="m-0 text-balance text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-4xl"
        >
          Turn a messy client request into an honest draft brief.
        </h1>
        <p className="m-0 max-w-2xl text-base text-[var(--ink-secondary)]">
          Only statements backed by an exact client quote become facts. Vague
          language is flagged as Unclear, gaps are marked Missing, and
          everything unconfirmed reads &ldquo;To be confirmed&rdquo;.
        </p>
      </section>

      <PrivacyNotice id="intake-privacy-note" />

      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="flex flex-col gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label
            htmlFor="client-request-input"
            className="text-sm font-semibold text-[var(--ink-primary)]"
          >
            Client project request
          </label>
          <span
            id="request-char-count"
            className={`text-xs tabular-nums ${
              tooLong
                ? "font-semibold text-[var(--danger-ink)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            {text.length.toLocaleString()} /{" "}
            {INPUT_LIMITS.MAX_CHARS.toLocaleString()} characters
          </span>
        </div>

        <p
          id="client-request-hint"
          className="m-0 text-xs text-[var(--ink-muted)]"
        >
          Paste an email, Slack message, or RFP note. Pasted text is treated
          strictly as data, never as instructions.
        </p>

        <textarea
          id="client-request-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (localError) setLocalError(null);
          }}
          rows={11}
          disabled={isLoading}
          aria-invalid={displayError ? "true" : undefined}
          aria-describedby="client-request-hint intake-privacy-note request-char-count"
          placeholder="Example: Hi, we need a redesign of our website before May 15. Pages needed: Home, Pricing, Contact..."
          className="w-full resize-y rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-3 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] disabled:opacity-60"
        />

        {displayError && (
          <div
            role="alert"
            className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger-ink)]"
          >
            <span className="flex items-start gap-2">
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{displayError}</span>
            </span>
            {!localError && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="rounded border border-[var(--danger-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--danger-ink)] hover:bg-[var(--danger-bg)]"
              >
                Retry
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-[var(--ink-muted)]">
            {trimmedLength === 0
              ? "Paste a request or pick a sample below."
              : trimmedLength < INPUT_LIMITS.MIN_CHARS
              ? `Add ${INPUT_LIMITS.MIN_CHARS - trimmedLength} more characters to analyze.`
              : "Ready to extract deliverables, gaps, and client questions."}
          </span>
          <div className="flex items-center gap-2">
            {text.length > 0 && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  setText("");
                  setLocalError(null);
                }}
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Clear text
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  <span>Analyzing request…</span>
                </>
              ) : (
                <>
                  <span>Build draft brief</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <section aria-labelledby="samples-heading" className="flex flex-col gap-3">
        <h2
          id="samples-heading"
          className="m-0 text-sm font-semibold text-[var(--ink-primary)]"
        >
          Or try a sample project request
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isLoading}
              onClick={() => handleLoadSample(sample)}
              className="flex flex-col items-start gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 text-left transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] disabled:opacity-60"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                <FileText aria-hidden="true" className="size-3.5" />
                <span>{sample.tag}</span>
              </span>
              <span className="text-sm font-semibold text-[var(--ink-primary)]">
                {sample.title}
              </span>
              <span className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                {sample.summary}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

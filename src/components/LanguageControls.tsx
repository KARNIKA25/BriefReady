"use client";

import { Globe, Loader2 } from "lucide-react";
import { AI_OUTPUT_AUTO, SUPPORTED_LANGUAGES } from "@/lib/i18n/languages";
import { useLanguage } from "./LanguageProvider";

export function LanguageControls() {
  const {
    uiLanguage,
    outputLanguage,
    messages,
    isTranslating,
    setUiLanguage,
    setOutputLanguage,
  } = useLanguage();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center gap-1.5">
        <label
          htmlFor="ui-lang-select"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)]"
        >
          {isTranslating ? (
            <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
          ) : (
            <Globe aria-hidden="true" className="size-3.5" />
          )}
          <span className="sr-only sm:not-sr-only">{messages.uiLanguage}</span>
        </label>
        <select
          id="ui-lang-select"
          value={uiLanguage}
          onChange={(e) => setUiLanguage(e.target.value)}
          disabled={isTranslating}
          aria-label={messages.uiLanguage}
          className="max-w-[9.5rem] rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--ink-primary)] disabled:opacity-60"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName} ({lang.name})
            </option>
          ))}
        </select>
      </div>

      <div className="inline-flex items-center gap-1.5">
        <label
          htmlFor="output-lang-select"
          className="hidden text-xs font-medium text-[var(--ink-secondary)] md:inline"
        >
          {messages.outputLanguage}
        </label>
        <select
          id="output-lang-select"
          value={outputLanguage}
          onChange={(e) => setOutputLanguage(e.target.value)}
          aria-label={messages.outputLanguage}
          className="max-w-[9.5rem] rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--ink-primary)]"
        >
          <option value={AI_OUTPUT_AUTO}>{messages.autoDetect}</option>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName} ({lang.name})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

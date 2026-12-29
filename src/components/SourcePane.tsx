"use client";

import { FileText } from "lucide-react";
import type { SourceDocument } from "@/lib/types";

interface SourcePaneProps {
  sources: SourceDocument[];
  activeSourceId: string;
  onSelectSource: (sourceId: string) => void;
}

export function SourcePane({
  sources,
  activeSourceId,
  onSelectSource,
}: SourcePaneProps) {
  const activeSource =
    sources.find((source) => source.id === activeSourceId) ?? sources[0];

  if (!activeSource) return null;

  return (
    <aside
      aria-label="Original source text"
      className="flex min-w-0 flex-col rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] lg:sticky lg:top-[4.5rem] lg:max-h-[calc(100dvh-5.5rem)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText aria-hidden="true" className="size-4 text-[var(--accent)]" />
          <h2 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
            Source text
          </h2>
        </div>
        <span className="text-xs text-[var(--ink-muted)]">
          {sources.length === 1 ? "1 source" : `${sources.length} sources`}
        </span>
      </div>

      {sources.length > 1 && (
        <div className="flex gap-1 overflow-x-auto border-b border-[var(--border-default)] px-3 py-2">
          {sources.map((source) => {
            const selected = source.id === activeSource.id;
            return (
              <button
                key={source.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectSource(source.id)}
                className={`flex-none rounded-md border px-2.5 py-1 text-xs font-medium ${
                  selected
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                {source.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="pane-scroll min-h-[10rem] flex-1 overflow-y-auto px-4 py-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span className="font-semibold text-[var(--ink-secondary)]">
            {activeSource.label}
          </span>
          <span>Read-only original</span>
        </div>
        <div className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[var(--ink-primary)]">
          {activeSource.text}
        </div>
      </div>
    </aside>
  );
}

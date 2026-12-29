"use client";

import {
  CheckCircle2,
  CircleDashed,
  GitCompareArrows,
  HelpCircle,
  Info,
  OctagonAlert,
  PencilLine,
  ShieldAlert,
} from "lucide-react";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type ItemStatus,
  type QuestionPriority,
} from "@/lib/types";

export function ItemStatusBadge({ status }: { status: ItemStatus }) {
  if (status === "confirmed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[var(--confirmed-border)] bg-[var(--confirmed-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--confirmed-ink)]">
        <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{STATUS_LABELS.confirmed}</span>
      </span>
    );
  }
  if (status === "unclear") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--unclear-border)] bg-[var(--unclear-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--unclear-ink)]">
        <HelpCircle aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{STATUS_LABELS.unclear}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-dotted border-[var(--missing-border)] bg-[var(--missing-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--missing-ink)]">
      <CircleDashed aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{STATUS_LABELS.missing}</span>
    </span>
  );
}

export function UnverifiedQuoteBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--danger-ink)]">
      <ShieldAlert aria-hidden="true" className="size-3.5 shrink-0" />
      <span>Quote unverified — flagged for review</span>
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: QuestionPriority }) {
  if (priority === "blocking") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--danger-ink)]">
        <OctagonAlert aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{PRIORITY_LABELS.blocking}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[var(--missing-border)] bg-[var(--missing-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--missing-ink)]">
      <Info aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{PRIORITY_LABELS.non_blocking}</span>
    </span>
  );
}

export function ManualEditBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--ink-primary)]">
      <PencilLine aria-hidden="true" className="size-3 shrink-0" />
      <span>Manually edited</span>
    </span>
  );
}

export function ConflictBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-double border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--danger-ink)]">
      <GitCompareArrows aria-hidden="true" className="size-3.5 shrink-0" />
      <span>Conflict</span>
    </span>
  );
}

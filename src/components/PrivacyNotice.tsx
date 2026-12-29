"use client";

import { ShieldAlert } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface PrivacyNoticeProps {
  compact?: boolean;
  id?: string;
}

export function PrivacyNotice({ compact = false, id }: PrivacyNoticeProps) {
  const { messages } = useLanguage();
  return (
    <div
      id={id}
      role="note"
      className={`flex items-start gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] ${
        compact ? "px-3 py-2 text-xs" : "px-4 py-3 text-sm"
      }`}
    >
      <ShieldAlert
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-[var(--ink-primary)]"
      />
      <p className="m-0 leading-relaxed">
        <strong className="font-semibold text-[var(--ink-primary)]">
          {messages.privacyTitle}
        </strong>{" "}
        {messages.privacyBody}
      </p>
    </div>
  );
}

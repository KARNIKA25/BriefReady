"use client";

import { useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";

interface ClearDataDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ClearDataDialog({
  open,
  onCancel,
  onConfirm,
}: ClearDataDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="clear-data-title"
      aria-describedby="clear-data-desc"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(92dvw,26rem)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 text-[var(--ink-primary)] shadow-xl"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]">
          <Trash2 aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0">
          <h2 id="clear-data-title" className="m-0 text-base font-semibold">
            Clear all saved session data?
          </h2>
          <p
            id="clear-data-desc"
            className="mt-1.5 mb-0 text-sm text-[var(--ink-secondary)]"
          >
            This removes the pasted request, replies, extracted items, edits,
            questions, and preview stored in your browser&apos;s local storage.
            This cannot be undone.
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-border)] px-3.5 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Clear data
        </button>
      </div>
    </dialog>
  );
}

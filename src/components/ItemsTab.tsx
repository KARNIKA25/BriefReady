"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  BRIEF_CATEGORIES,
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  ITEM_STATUSES,
  STATUS_LABELS,
  type BriefCategory,
  type BriefItem,
  type ItemStatus,
} from "@/lib/types";
import { ItemStatusBadge, ManualEditBadge } from "./StatusBadge";

interface ItemsTabProps {
  items: BriefItem[];
  onUpdateItem: (id: string, patch: Partial<BriefItem>) => void;
  onAddItem: (category: BriefCategory) => void;
  onDeleteItem: (id: string) => void;
}

type StatusFilter = "all" | ItemStatus;

export function ItemsTab({
  items,
  onUpdateItem,
  onAddItem,
  onDeleteItem,
}: ItemsTabProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);

  const counts = {
    all: items.length,
    confirmed: items.filter((i) => i.status === "confirmed").length,
    unclear: items.filter((i) => i.status === "unclear").length,
    missing: items.filter((i) => i.status === "missing").length,
  };

  const filteredItems =
    statusFilter === "all"
      ? items
      : items.filter((item) => item.status === statusFilter);

  return (
    <div className="flex flex-col gap-5">
      <div
        role="group"
        aria-label="Filter items by status"
        className="flex flex-wrap items-center gap-2"
      >
        {(["all", ...ITEM_STATUSES] as StatusFilter[]).map((filter) => {
          const active = statusFilter === filter;
          const label = filter === "all" ? "All" : STATUS_LABELS[filter];
          return (
            <button
              key={filter}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(filter)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {label} ({counts[filter]})
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-6">
        {BRIEF_CATEGORIES.map((category) => {
          const categoryItems = filteredItems.filter(
            (item) => item.category === category
          );

          return (
            <section
              key={category}
              aria-labelledby={`cat-heading-${category}`}
              className="flex flex-col gap-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] pb-2">
                <div>
                  <h3
                    id={`cat-heading-${category}`}
                    className="m-0 text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    {CATEGORY_LABELS[category]}
                  </h3>
                  <p className="m-0 text-xs text-[var(--ink-muted)]">
                    {CATEGORY_DESCRIPTIONS[category]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddItem(category);
                    setStatusFilter("all");
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Plus aria-hidden="true" className="size-3.5" />
                  <span>Add item</span>
                </button>
              </div>

              {categoryItems.length === 0 ? (
                <p className="m-0 rounded-lg border border-dotted border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
                  {statusFilter === "all"
                    ? "No items listed yet — To be confirmed."
                    : `No ${STATUS_LABELS[statusFilter].toLowerCase()} items in this category.`}
                </p>
              ) : (
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                  {categoryItems.map((item) => {
                    const isEditing = editingId === item.id;
                    const borderClass =
                      item.status === "confirmed"
                        ? "border-solid border-[var(--border-default)]"
                        : item.status === "unclear"
                        ? "border-dashed border-[var(--unclear-border)]"
                        : "border-dotted border-[var(--missing-border)]";

                    return (
                      <li
                        key={item.id}
                        className={`rounded-lg border ${borderClass} bg-[var(--bg-surface)] p-3.5`}
                      >
                        {isEditing ? (
                          <ItemEditor
                            item={item}
                            onChange={(patch) => onUpdateItem(item.id, patch)}
                            onDone={() => setEditingId(null)}
                            onDelete={() => {
                              setEditingId(null);
                              onDeleteItem(item.id);
                            }}
                          />
                        ) : (
                          <div className="flex flex-col gap-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-[var(--ink-primary)]">
                                  {item.title}
                                </span>
                                <ItemStatusBadge status={item.status} />
                                {item.manuallyEdited && <ManualEditBadge />}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingId(item.id)}
                                  aria-label={`Edit ${item.title}`}
                                  className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteItem(item.id)}
                                  aria-label={`Delete ${item.title}`}
                                  className="inline-flex items-center justify-center rounded border border-transparent p-1 text-[var(--ink-muted)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
                                >
                                  <Trash2 aria-hidden="true" className="size-3.5" />
                                </button>
                              </div>
                            </div>

                            <p className="m-0 text-sm text-[var(--ink-primary)]">
                              {item.value}
                            </p>

                            {item.quote && (
                              <blockquote className="m-0 rounded-md border-l-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
                                <span className="font-medium text-[var(--ink-primary)]">
                                  {item.sourceLabel ?? "Original request"}:
                                </span>{" "}
                                &ldquo;{item.quote}&rdquo;
                              </blockquote>
                            )}

                            {item.note && (
                              <p className="m-0 text-xs text-[var(--ink-muted)]">
                                Note: {item.note}
                              </p>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function ItemEditor({
  item,
  onChange,
  onDone,
  onDelete,
}: {
  item: BriefItem;
  onChange: (patch: Partial<BriefItem>) => void;
  onDone: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`item-title-${item.id}`}
            className="text-xs font-semibold text-[var(--ink-secondary)]"
          >
            Title
          </label>
          <input
            id={`item-title-${item.id}`}
            type="text"
            value={item.title}
            onChange={(e) => onChange({ title: e.target.value })}
            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)]"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`item-category-${item.id}`}
              className="text-xs font-semibold text-[var(--ink-secondary)]"
            >
              Category
            </label>
            <select
              id={`item-category-${item.id}`}
              value={item.category}
              onChange={(e) =>
                onChange({ category: e.target.value as BriefCategory })
              }
              className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1.5 text-sm text-[var(--ink-primary)]"
            >
              {BRIEF_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`item-status-${item.id}`}
              className="text-xs font-semibold text-[var(--ink-secondary)]"
            >
              Label
            </label>
            <select
              id={`item-status-${item.id}`}
              value={item.status}
              onChange={(e) => {
                const nextStatus = e.target.value as ItemStatus;
                onChange({
                  status: nextStatus,
                  quote: nextStatus === "missing" ? null : item.quote,
                  sourceId: nextStatus === "missing" ? null : item.sourceId,
                  sourceLabel:
                    nextStatus === "missing" ? null : item.sourceLabel,
                });
              }}
              className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1.5 text-sm text-[var(--ink-primary)]"
            >
              {ITEM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor={`item-value-${item.id}`}
          className="text-xs font-semibold text-[var(--ink-secondary)]"
        >
          Details
        </label>
        <textarea
          id={`item-value-${item.id}`}
          rows={2}
          value={item.value}
          onChange={(e) => onChange({ value: e.target.value })}
          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)]"
        />
      </div>

      {item.status !== "missing" && (
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`item-quote-${item.id}`}
            className="text-xs font-semibold text-[var(--ink-secondary)]"
          >
            Exact source quote
          </label>
          <textarea
            id={`item-quote-${item.id}`}
            rows={2}
            value={item.quote ?? ""}
            onChange={(e) =>
              onChange({
                quote: e.target.value.length > 0 ? e.target.value : null,
              })
            }
            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)]"
          />
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label
          htmlFor={`item-note-${item.id}`}
          className="text-xs font-semibold text-[var(--ink-secondary)]"
        >
          Review note (optional)
        </label>
        <input
          id={`item-note-${item.id}`}
          type="text"
          value={item.note ?? ""}
          onChange={(e) =>
            onChange({ note: e.target.value.length > 0 ? e.target.value : null })
          }
          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--danger-ink)] hover:opacity-90"
        >
          <Trash2 aria-hidden="true" className="size-3.5" />
          <span>Delete</span>
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-md border border-[var(--accent)] bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          Done editing
        </button>
      </div>
    </div>
  );
}

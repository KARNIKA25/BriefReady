"use client";

import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Highlighter,
  Image as ImageIcon,
  MapPin,
  Menu,
  Quote,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  PREVIEW_SECTION_LABELS,
  type PreviewField,
  type PreviewSection,
} from "@/lib/types";
import type { SourceHighlight } from "./SourcePane";

interface WireframeSectionProps {
  section: PreviewSection;
  pageName: string;
  onHighlight: (highlight: SourceHighlight) => void;
  onKeep: () => void;
  onRemove: () => void;
}

function PlaceholderBox({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center rounded border border-dashed border-neutral-400 bg-neutral-200/80 px-2.5 py-2 text-center text-[11px] font-medium text-neutral-700 ${className}`}
    >
      <span>{label}: To be confirmed</span>
    </div>
  );
}

function FieldSlot({
  field,
  fallbackLabel,
}: {
  field?: PreviewField;
  fallbackLabel: string;
}) {
  if (field?.isConfirmed && field.confirmedText) {
    return (
      <div className="rounded border border-neutral-500 bg-white px-2.5 py-1.5 text-xs text-neutral-900">
        <span className="font-semibold text-neutral-700">{field.label}: </span>
        <span>{field.confirmedText}</span>
      </div>
    );
  }
  return <PlaceholderBox label={field?.label ?? fallbackLabel} />;
}

/**
 * Renders strictly fixed low-fidelity wireframe React components in neutral
 * grayscale. Never executes or injects HTML from the model and never invents
 * business names, prices, text, colours, or branding.
 */
function SectionWireframeBody({ section }: { section: PreviewSection }) {
  const f = section.fields;

  switch (section.type) {
    case "header":
      return (
        <div className="flex items-center justify-between gap-3">
          <PlaceholderBox label="Logo / name" className="min-w-[8rem] py-1.5" />
          <div className="wireframe-header-nav items-center gap-2">
            {(f.length > 0 ? f.slice(0, 4) : [{ label: "Nav item", isConfirmed: false, confirmedText: null }]).map(
              (item, idx) =>
                item.isConfirmed && item.confirmedText ? (
                  <span
                    key={idx}
                    className="rounded border border-neutral-500 bg-white px-2 py-1 text-[11px] font-medium text-neutral-900"
                  >
                    {item.confirmedText}
                  </span>
                ) : (
                  <span
                    key={idx}
                    className="rounded border border-dashed border-neutral-400 bg-neutral-200/80 px-2 py-1 text-[11px] text-neutral-700"
                  >
                    To be confirmed
                  </span>
                )
            )}
          </div>
          <span
            aria-label="Mobile menu placeholder"
            className="wireframe-header-menu items-center gap-1 rounded border border-neutral-400 bg-neutral-100 px-2 py-1 text-[11px] text-neutral-700"
          >
            <Menu aria-hidden="true" className="size-3.5" />
            <span>Menu</span>
          </span>
        </div>
      );

    case "hero":
      return (
        <div className="wireframe-hero-inner flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <FieldSlot field={f[0]} fallbackLabel="Headline" />
            <FieldSlot field={f[1]} fallbackLabel="Subheading" />
            <div className="flex flex-wrap gap-2 pt-1">
              <PlaceholderBox label="Primary CTA" className="w-fit py-1.5" />
            </div>
          </div>
          <div className="flex min-h-[7rem] flex-col items-center justify-center gap-1 rounded border border-dashed border-neutral-400 bg-neutral-200/80 p-3 text-center text-[11px] text-neutral-700">
            <ImageIcon aria-hidden="true" className="size-5 text-neutral-600" />
            <span>Hero image — To be confirmed</span>
          </div>
        </div>
      );

    case "features":
      return (
        <div className="wireframe-grid-auto wireframe-grid-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-neutral-50 p-2.5"
            >
              <div className="h-2.5 w-8 rounded bg-neutral-300" />
              <FieldSlot field={f[idx]} fallbackLabel={`Item ${idx + 1}`} />
            </div>
          ))}
        </div>
      );

    case "gallery":
      return (
        <div className="wireframe-grid-auto wireframe-grid-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded border border-dashed border-neutral-400 bg-neutral-200/80 p-2 text-center text-[11px] text-neutral-700"
            >
              <ImageIcon aria-hidden="true" className="size-4 text-neutral-600" />
              <span>Image {idx + 1} — To be confirmed</span>
            </div>
          ))}
        </div>
      );

    case "product_grid":
      return (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <FieldSlot field={f[0]} fallbackLabel="Category filters" />
          </div>
          <div className="wireframe-grid-auto wireframe-grid-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-neutral-50 p-2"
              >
                <div className="flex aspect-square items-center justify-center rounded border border-dashed border-neutral-400 bg-neutral-200/80 text-[11px] text-neutral-700">
                  <ImageIcon aria-hidden="true" className="mr-1 size-4" />
                  <span>Photo</span>
                </div>
                <PlaceholderBox label="Name" className="py-1" />
                <PlaceholderBox label="Price" className="py-1" />
              </div>
            ))}
          </div>
        </div>
      );

    case "pricing":
      return (
        <div className="wireframe-grid-auto wireframe-grid-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-neutral-50 p-2.5"
            >
              <PlaceholderBox label={`Plan ${idx + 1} name`} className="py-1" />
              <PlaceholderBox label="Price" className="py-2" />
              <PlaceholderBox label="Included items" className="py-3" />
            </div>
          ))}
        </div>
      );

    case "testimonials":
      return (
        <div className="wireframe-grid-auto">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-neutral-50 p-3"
            >
              <Quote aria-hidden="true" className="size-4 text-neutral-500" />
              <PlaceholderBox label={`Quote ${idx + 1}`} />
              <PlaceholderBox label="Attribution" className="py-1" />
            </div>
          ))}
        </div>
      );

    case "content_block":
      return (
        <div className="flex flex-col gap-2">
          <FieldSlot field={f[0]} fallbackLabel="Section heading" />
          <FieldSlot field={f[1]} fallbackLabel="Body copy" />
          {f.slice(2, 4).map((field, idx) => (
            <FieldSlot key={idx} field={field} fallbackLabel="Details" />
          ))}
        </div>
      );

    case "faq":
      return (
        <div className="flex flex-col gap-1.5">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 rounded border border-dashed border-neutral-400 bg-neutral-200/80 px-3 py-2 text-[11px] text-neutral-700"
            >
              <span>Question {idx + 1}: To be confirmed</span>
              <ChevronDown aria-hidden="true" className="size-3.5 shrink-0" />
            </div>
          ))}
        </div>
      );

    case "cta":
      return (
        <div className="flex flex-col items-center gap-2 rounded border border-neutral-300 bg-neutral-100 p-4 text-center">
          <FieldSlot field={f[0]} fallbackLabel="CTA headline" />
          <PlaceholderBox label="Button label" className="w-fit py-1.5" />
        </div>
      );

    case "form":
      return (
        <div className="flex flex-col gap-2 rounded border border-neutral-300 bg-neutral-50 p-3">
          {(f.length > 0
            ? f.slice(0, 4)
            : [
                { label: "Field 1", isConfirmed: false, confirmedText: null },
                { label: "Field 2", isConfirmed: false, confirmedText: null },
                { label: "Message", isConfirmed: false, confirmedText: null },
              ]
          ).map((field, idx) => (
            <FieldSlot key={idx} field={field} fallbackLabel={`Field ${idx + 1}`} />
          ))}
          <PlaceholderBox label="Submit button label" className="w-fit py-1.5" />
        </div>
      );

    case "map_location":
      return (
        <div className="wireframe-grid-auto">
          <div className="flex min-h-[6rem] flex-col items-center justify-center gap-1 rounded border border-dashed border-neutral-400 bg-neutral-200/80 p-3 text-[11px] text-neutral-700">
            <MapPin aria-hidden="true" className="size-5 text-neutral-600" />
            <span>Map / location — To be confirmed</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <FieldSlot field={f[0]} fallbackLabel="Address" />
            <FieldSlot field={f[1]} fallbackLabel="Opening hours" />
          </div>
        </div>
      );

    case "booking":
      return (
        <div className="wireframe-grid-auto">
          <div className="flex min-h-[6rem] flex-col items-center justify-center gap-1 rounded border border-dashed border-neutral-400 bg-neutral-200/80 p-3 text-[11px] text-neutral-700">
            <Calendar aria-hidden="true" className="size-5 text-neutral-600" />
            <span>Schedule / calendar — To be confirmed</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <FieldSlot field={f[0]} fallbackLabel="Booking details" />
            <PlaceholderBox label="Submit / inquiry button" className="py-1.5" />
          </div>
        </div>
      );

    case "footer":
      return (
        <div className="wireframe-grid-auto">
          <PlaceholderBox label="Links & navigation" className="py-2" />
          <PlaceholderBox label="Contact & legal info" className="py-2" />
        </div>
      );
  }
}

export function WireframeSectionCard({
  section,
  pageName,
  onHighlight,
  onKeep,
  onRemove,
}: WireframeSectionProps) {
  const isConfirmed = section.status === "confirmed";
  const isUnverified = section.quoteVerification.status === "failed";
  const canHighlight =
    section.quoteVerification.status === "verified" &&
    section.quoteVerification.startIndex !== null &&
    section.quoteVerification.endIndex !== null &&
    section.sourceId !== null;

  function triggerHighlight() {
    if (!canHighlight) return;
    onHighlight({
      sourceId: section.sourceId!,
      startIndex: section.quoteVerification.startIndex!,
      endIndex: section.quoteVerification.endIndex!,
      label: `${pageName} — ${section.label}`,
    });
  }

  return (
    <div
      className={`rounded-lg p-3 ${
        isConfirmed
          ? "border-2 border-solid border-neutral-800 bg-white"
          : "border-2 border-dashed border-neutral-500 bg-neutral-50"
      }`}
    >
      <div className="mb-2.5 flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-neutral-900">
            {section.label}
          </span>
          <span className="rounded bg-neutral-200 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-neutral-700">
            {PREVIEW_SECTION_LABELS[section.type]}
          </span>
          {isConfirmed ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-solid border-neutral-800 bg-white px-2 py-0.5 text-[11px] font-semibold text-neutral-900">
              <CheckCircle2 aria-hidden="true" className="size-3" />
              <span>Confirmed</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-neutral-600 bg-neutral-200 px-2 py-0.5 text-[11px] font-semibold text-neutral-900">
              <HelpCircle aria-hidden="true" className="size-3" />
              <span>Suggestion, not confirmed</span>
            </span>
          )}
          {isUnverified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-neutral-700 bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-900">
              <ShieldAlert aria-hidden="true" className="size-3" />
              <span>Quote unverified</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {canHighlight && (
            <button
              type="button"
              onClick={triggerHighlight}
              className="inline-flex items-center gap-1 rounded border border-neutral-700 bg-white px-2 py-1 text-[11px] font-semibold text-neutral-900 hover:bg-neutral-100"
            >
              <Highlighter aria-hidden="true" className="size-3" />
              <span>View quote</span>
            </button>
          )}
          {!isConfirmed && (
            <>
              <button
                type="button"
                onClick={onKeep}
                className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold ${
                  section.userDecision === "kept"
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-700 bg-white text-neutral-900 hover:bg-neutral-200"
                }`}
              >
                <Check aria-hidden="true" className="size-3" />
                <span>
                  {section.userDecision === "kept"
                    ? "Kept (question added)"
                    : "Keep"}
                </span>
              </button>
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove suggested section ${section.label}`}
                className="inline-flex items-center gap-1 rounded border border-neutral-500 bg-white px-2 py-1 text-[11px] font-medium text-neutral-800 hover:bg-neutral-200"
              >
                <Trash2 aria-hidden="true" className="size-3" />
                <span>Remove</span>
              </button>
            </>
          )}
        </div>
      </div>

      {isConfirmed && canHighlight ? (
        <button
          type="button"
          onClick={triggerHighlight}
          aria-label={`Click to highlight source quote for ${section.label}`}
          className="block w-full cursor-pointer border-0 bg-transparent p-0 text-left"
        >
          <SectionWireframeBody section={section} />
        </button>
      ) : (
        <SectionWireframeBody section={section} />
      )}
    </div>
  );
}

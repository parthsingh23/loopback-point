"use client";

import { AlertTriangle } from "lucide-react";
import type { ContainerType } from "@/lib/types";

interface ContainerOption {
  id: ContainerType;
  label: string;
  detail: string;
  accepted: boolean;
  reason?: string;
}

const OPTIONS: ContainerOption[] = [
  {
    id: "bowl",
    label: "LoopBack Bowl",
    detail: "Stamped reusable meal bowl",
    accepted: true,
  },
  {
    id: "cup",
    label: "LoopBack Cup",
    detail: "Stamped beverage cup",
    accepted: true,
  },
  {
    id: "single_use",
    label: "Single-use Box",
    detail: "Disposable plastic or foil",
    accepted: false,
    reason:
      "Only stamped LoopBack reusable containers belong here. Place disposable packaging in regular recycling or waste.",
  },
  {
    id: "unrinsed",
    label: "Un-rinsed Container",
    detail: "Has food scraps or liquid",
    accepted: false,
    reason:
      "To keep the station clean and hygienic, please empty and lightly rinse your container before dropping it off.",
  },
];

interface ContainerCheckProps {
  selectedType: ContainerType;
  onSelectType: (type: ContainerType) => void;
  prep: {
    is_empty_and_rinsed: boolean;
    lid_included: boolean;
    label_visible: boolean;
  };
  onChangePrep: (key: "is_empty_and_rinsed" | "lid_included" | "label_visible", value: boolean) => void;
}

export function ContainerCheck({
  selectedType,
  onSelectType,
  prep,
  onChangePrep,
}: ContainerCheckProps) {
  const activeOption = OPTIONS.find((o) => o.id === selectedType) ?? OPTIONS[0];

  return (
    <div className="space-y-4">
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg p-5">
        <h2 className="text-sm font-semibold text-[var(--ink)] mb-3">
          1. Select what you are returning
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OPTIONS.map((opt) => {
            const selected = opt.id === selectedType;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectType(opt.id)}
                className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                  selected
                    ? opt.accepted
                      ? "bg-[var(--signal-green-soft)] border-[var(--signal-green)]"
                      : "bg-[var(--signal-red-soft)] border-[var(--signal-red)]"
                    : "bg-[var(--surface)] border-[var(--line)] hover:border-[var(--line-strong)]"
                }`}
              >
                <div className="text-sm font-semibold text-[var(--ink)]">
                  {opt.label}
                </div>
                <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  {opt.detail}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {!activeOption.accepted ? (
        <div
          role="alert"
          className="flex gap-3 p-4 rounded-lg border bg-[var(--signal-amber-soft)] border-[var(--signal-amber-border)] text-[var(--signal-amber)]"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm leading-relaxed">
            <div className="font-semibold">Not accepted: {activeOption.label}</div>
            <p className="mt-0.5">{activeOption.reason}</p>
          </div>
        </div>
      ) : (
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[var(--ink)] mb-3">
            2. Quick preparation check
          </h2>
          <div className="space-y-2.5">
            {[
              {
                key: "is_empty_and_rinsed" as const,
                label: "Container is empty and lightly rinsed",
              },
              {
                key: "lid_included" as const,
                label: "Lid is removed or nested with the container",
              },
              {
                key: "label_visible" as const,
                label: "LoopBack return stamp is visible",
              },
            ].map((row) => (
              <label
                key={row.key}
                className="flex items-start gap-3 p-2.5 rounded-md hover:bg-[var(--surface-muted)] cursor-pointer text-sm text-[var(--ink)]"
              >
                <input
                  type="checkbox"
                  checked={prep[row.key]}
                  onChange={(e) => onChangePrep(row.key, e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[var(--signal-green)] shrink-0"
                />
                <span>{row.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

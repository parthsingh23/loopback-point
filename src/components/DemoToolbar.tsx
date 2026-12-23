"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, Sparkles } from "lucide-react";
import type { ScreenId } from "@/types/loopback";

interface DemoToolbarProps {
  currentScreen: ScreenId;
  onTriggerDemo: (
    preset: "happy" | "full" | "bad-container" | "operator",
  ) => void;
  onReset: () => void;
}

const JOURNEY_STEPS: { id: ScreenId; label: string }[] = [
  { id: "discover", label: "Discover" },
  { id: "station", label: "Check & Rules" },
  { id: "outcome", label: "Outcome" },
  { id: "reminders", label: "Reminder" },
  { id: "operator", label: "Operator" },
];

export function DemoToolbar({
  currentScreen,
  onTriggerDemo,
  onReset,
}: DemoToolbarProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border-b border-slate-200 bg-slate-900 text-slate-200">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-teal-300">
            <Sparkles className="h-3.5 w-3.5" />
            Interactive Prototype
          </span>
          <span className="hidden text-slate-400 lg:inline">
            Mock data stored locally in your browser
          </span>
          <div className="hidden items-center gap-1.5 xl:flex">
            {JOURNEY_STEPS.map((step, idx) => {
              const active = step.id === currentScreen;
              return (
                <span key={step.id} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <span className="text-slate-600">/</span>}
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                      active
                        ? "bg-teal-500/20 text-teal-200"
                        : "text-slate-400"
                    }`}
                  >
                    {idx + 1}. {step.label}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-700"
        >
          Demo Controls
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-slate-800 bg-slate-950/60">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onTriggerDemo("happy")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:border-emerald-500 hover:bg-slate-700"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Happy Path (Open Station)
              </button>
              <button
                type="button"
                onClick={() => onTriggerDemo("full")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:border-rose-500 hover:bg-slate-700"
              >
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                Unexpected: Full Station
              </button>
              <button
                type="button"
                onClick={() => onTriggerDemo("bad-container")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:border-amber-500 hover:bg-slate-700"
              >
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                Unexpected: Unaccepted Item
              </button>
              <button
                type="button"
                onClick={() => onTriggerDemo("operator")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:border-teal-500 hover:bg-slate-700"
              >
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                Operator Dashboard
              </button>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

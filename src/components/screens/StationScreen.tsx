"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Minus,
  Phone,
  Plus,
  UserCheck,
} from "lucide-react";
import { CapacityBar } from "@/components/ui/CapacityBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CONTAINER_OPTIONS } from "@/data/mockData";
import { getCapacityPct, getEffectiveStatus, getStatusLabel } from "@/lib/stations";
import type { PrepChecks, Station } from "@/types/loopback";

interface StationScreenProps {
  station: Station;
  selectedContainerId: string;
  returnQuantity: number;
  simulateFull: boolean;
  prepChecks: PrepChecks;
  onBack: () => void;
  onToggleSimulateFull: (value: boolean) => void;
  onSelectContainer: (id: string) => void;
  onQuantityChange: (qty: number) => void;
  onTogglePrep: (key: keyof PrepChecks, checked: boolean) => void;
  onCheckAllPrep: () => void;
  onDropOff: () => void;
  onGoRecovery: () => void;
}

export function StationScreen({
  station,
  selectedContainerId,
  returnQuantity,
  simulateFull,
  prepChecks,
  onBack,
  onToggleSimulateFull,
  onSelectContainer,
  onQuantityChange,
  onTogglePrep,
  onCheckAllPrep,
  onDropOff,
  onGoRecovery,
}: StationScreenProps) {
  const eff = simulateFull ? "full" : getEffectiveStatus(station);
  const isUnavailable = eff === "full" || eff === "closed";
  const pct = simulateFull ? 100 : getCapacityPct(station);
  const currentCap = simulateFull ? station.maxCapacity : station.capacity;
  const remainingSlots = Math.max(0, station.maxCapacity - currentCap);
  const maxAllowedQty = Math.max(1, Math.min(5, remainingSlots || 1));
  const clampedQty = Math.min(returnQuantity, maxAllowedQty);

  const selectedItem =
    CONTAINER_OPTIONS.find((c) => c.id === selectedContainerId) ??
    CONTAINER_OPTIONS[0];

  const allPrepChecked =
    prepChecks.empty && prepChecks.lid && prepChecks.label;
  const canDropOff = !isUnavailable && selectedItem.accepted && allPrepChecked;

  const disabledReason = !selectedItem.accepted
    ? `Select an eligible reusable container (${selectedItem.label} is not accepted).`
    : !allPrepChecked
      ? "Tick all 3 hygiene checks above to unlock the drop-off button."
      : null;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 transition hover:text-teal-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Return Points
      </button>

      {/* Station Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Step 2 · Check Container &amp; Rules
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {station.name}
          </h1>
          <p className="flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            {station.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={eff} />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:border-slate-300">
            <input
              type="checkbox"
              checked={simulateFull}
              onChange={(e) => onToggleSimulateFull(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-teal-700"
            />
            Simulate bin full
          </label>
        </div>
      </div>

      {/* Two-Column Web Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Station Info & Live Capacity */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">
              Station Status &amp; Capacity
            </h2>
            <div className="mt-4">
              <CapacityBar
                current={currentCap}
                max={station.maxCapacity}
                pct={pct}
                status={eff}
                labelPrefix="Current Capacity"
              />
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Opening Hours
                  </dt>
                  <dd className="text-sm font-medium text-slate-900">
                    {station.hours}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Next Collection
                  </dt>
                  <dd className="text-sm font-medium text-slate-900">
                    {station.nextCollection}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Site Operator
                  </dt>
                  <dd className="text-sm font-medium text-slate-900">
                    {station.operatorName}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Help Line
                  </dt>
                  <dd className="text-sm font-medium text-slate-900">
                    {station.operatorPhone}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">
              Accepted Packaging
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {station.accepted.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Right: Eligibility Check & CTA */}
        <section className="space-y-5 lg:col-span-7">
          {isUnavailable ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-600 text-white">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-rose-950">
                    Cannot accept returns right now ({getStatusLabel(eff)})
                  </h2>
                  <p className="text-sm leading-relaxed text-rose-900/90">
                    To prevent overflow and lost containers, drop-off is paused
                    until the next collection. Continue below to view the
                    nearest open alternate point or report an issue.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={onGoRecovery}
                      className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
                    >
                      Find Alternate Return Point
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                  1. What are you returning?
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Select an item to verify eligibility before placing it in the
                  slot.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {CONTAINER_OPTIONS.map((item) => {
                    const isSelected = item.id === selectedItem.id;
                    const borderClass = isSelected
                      ? item.accepted
                        ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600"
                        : "border-rose-500 bg-rose-50/70 ring-1 ring-rose-500"
                      : "border-slate-200 bg-white hover:border-slate-300";

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectContainer(item.id)}
                        className={`rounded-xl border p-4 text-left transition ${borderClass}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {item.label}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              item.accepted
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {item.accepted ? "Eligible" : "Check"}
                          </span>
                        </div>
                        <span className="mt-1 block text-xs text-slate-500">
                          {item.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedItem.accepted && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        How many {selectedItem.label}s?
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Bin after drop-off: {currentCap + clampedQty}/
                        {station.maxCapacity} slots ({remainingSlots} open)
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white p-1">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={clampedQty <= 1}
                        onClick={() => onQuantityChange(clampedQty - 1)}
                        className="grid h-7 w-7 place-items-center rounded-md text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-6 text-center text-sm font-bold text-slate-900">
                        {clampedQty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={clampedQty >= maxAllowedQty}
                        onClick={() => onQuantityChange(clampedQty + 1)}
                        className="grid h-7 w-7 place-items-center rounded-md text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {!selectedItem.accepted ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
                  <p className="font-bold">
                    Not accepted right now: {selectedItem.label}
                  </p>
                  <p className="mt-1 leading-relaxed text-amber-900">
                    {selectedItem.reason}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        2. Quick return checklist
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Confirm all three items to unlock the drop-off button.
                      </p>
                    </div>
                    {!allPrepChecked && (
                      <button
                        type="button"
                        onClick={onCheckAllPrep}
                        className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
                      >
                        Confirm all 3
                      </button>
                    )}
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {(
                      [
                        {
                          key: "empty" as const,
                          label: "Container is empty and lightly rinsed",
                        },
                        {
                          key: "lid" as const,
                          label: "Lid is removed or nested with the container",
                        },
                        {
                          key: "label" as const,
                          label: "LoopBack return label is visible",
                        },
                      ]
                    ).map((check) => (
                      <label
                        key={check.key}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-800 transition hover:border-teal-300"
                      >
                        <input
                          type="checkbox"
                          checked={prepChecks[check.key]}
                          onChange={(e) =>
                            onTogglePrep(check.key, e.target.checked)
                          }
                          className="h-4 w-4 rounded accent-teal-700"
                        />
                        <span className="font-medium">{check.label}</span>
                      </label>
                    ))}
                  </div>

                  {!allPrepChecked && (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
                      Almost ready — tick all three checks above to confirm your
                      container is ready for drop-off.
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                {disabledReason && (
                  <p className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-700">
                    <Info className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    {disabledReason}
                  </p>
                )}
                <button
                  type="button"
                  disabled={!canDropOff}
                  onClick={onDropOff}
                  className="w-full rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm shadow-teal-700/20 transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
                >
                  Drop Off {clampedQty} Container{clampedQty === 1 ? "" : "s"} at
                  Slot
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

import type { EffectiveStatus } from "@/lib/types";

interface CapacityMeterProps {
  capacity: number;
  maxCapacity: number;
  pct: number;
  status: EffectiveStatus;
}

export function CapacityMeter({
  capacity,
  maxCapacity,
  pct,
  status,
}: CapacityMeterProps) {
  const barColor =
    status === "open"
      ? "bg-[var(--signal-green)]"
      : status === "near_full"
      ? "bg-[var(--signal-amber)]"
      : status === "full"
      ? "bg-[var(--signal-red)]"
      : "bg-[var(--ink-tertiary)]";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)]">
        <span className="font-mono-tabular">
          {capacity} / {maxCapacity} slots used
        </span>
        <span className="font-mono-tabular font-medium text-[var(--ink)]">
          {pct}%
        </span>
      </div>
      <div
        className="h-2 w-full rounded-sm bg-[var(--surface-muted)] border border-[var(--line)] overflow-hidden"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Bin capacity ${pct} percent`}
      >
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>
    </div>
  );
}

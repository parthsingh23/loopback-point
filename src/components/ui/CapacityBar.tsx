import { getCapacityBarClass } from "@/lib/stations";
import type { EffectiveStatus } from "@/types/loopback";

interface CapacityBarProps {
  current: number;
  max: number;
  pct: number;
  status: EffectiveStatus;
  labelPrefix?: string;
}

export function CapacityBar({
  current,
  max,
  pct,
  status,
  labelPrefix = "Capacity",
}: CapacityBarProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>
          <span className="font-medium text-slate-700">{labelPrefix}:</span>{" "}
          {current}/{max} slots
        </span>
        <span className="font-semibold text-slate-800">{pct}% full</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className={`h-full rounded-full transition-all duration-300 ${getCapacityBarClass(status)}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

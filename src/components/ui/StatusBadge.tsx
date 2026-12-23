import { getStatusLabel } from "@/lib/stations";
import type { EffectiveStatus } from "@/types/loopback";

const STATUS_STYLES: Record<EffectiveStatus, string> = {
  open: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "near-full": "bg-amber-50 text-amber-800 border-amber-200",
  full: "bg-rose-50 text-rose-700 border-rose-200",
  closed: "bg-slate-100 text-slate-700 border-slate-300",
};

const DOT_STYLES: Record<EffectiveStatus, string> = {
  open: "bg-emerald-500",
  "near-full": "bg-amber-500",
  full: "bg-rose-500",
  closed: "bg-slate-500",
};

export function StatusBadge({ status }: { status: EffectiveStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status]}`}
        aria-hidden="true"
      />
      {getStatusLabel(status)}
    </span>
  );
}

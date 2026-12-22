import { AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import type { EffectiveStatus } from "@/lib/types";

const CONFIG: Record<
  EffectiveStatus,
  { label: string; classes: string; Icon: typeof CheckCircle2 }
> = {
  open: {
    label: "Open",
    classes:
      "bg-[var(--signal-green-soft)] text-[var(--signal-green)] border-[var(--signal-green-border)]",
    Icon: CheckCircle2,
  },
  near_full: {
    label: "Almost full",
    classes:
      "bg-[var(--signal-amber-soft)] text-[var(--signal-amber)] border-[var(--signal-amber-border)]",
    Icon: AlertTriangle,
  },
  full: {
    label: "Full",
    classes:
      "bg-[var(--signal-red-soft)] text-[var(--signal-red)] border-[var(--signal-red-border)]",
    Icon: XCircle,
  },
  closed: {
    label: "Closed",
    classes:
      "bg-[var(--surface-muted)] text-[var(--ink-secondary)] border-[var(--line-strong)]",
    Icon: Clock,
  },
};

export function StatusBadge({ status }: { status: EffectiveStatus }) {
  const { label, classes, Icon } = CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-medium whitespace-nowrap ${classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

import { Check, Clock, Phone, UserCheck } from "lucide-react";
import type { Station } from "@/lib/types";
import { CapacityMeter } from "./CapacityMeter";
import { StatusBadge } from "./StatusBadge";

const TYPE_LABELS: Record<string, string> = {
  bowl: "LoopBack Bowls",
  cup: "LoopBack Cups",
  crate: "Partner Grocery Crates",
};

export function StationSignage({ station }: { station: Station }) {
  return (
    <section
      aria-label="Physical station signage details"
      className="bg-[var(--surface)] border border-[var(--line)] rounded-lg overflow-hidden"
    >
      <div className="bg-[var(--ink)] text-white px-5 py-3 flex items-center justify-between gap-3">
        <span className="font-mono-tabular text-[11px] uppercase tracking-widest text-neutral-300">
          LoopBack Station · {station.id}
        </span>
        <span className="font-mono-tabular text-[11px] text-neutral-300">
          {station.hours}
        </span>
      </div>

      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              {station.name}
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">
              {station.location}
            </p>
          </div>
          <StatusBadge status={station.effective_status} />
        </div>

        <CapacityMeter
          capacity={station.capacity}
          maxCapacity={station.max_capacity}
          pct={station.capacity_pct}
          status={station.effective_status}
        />

        <div className="pt-3 border-t border-[var(--line)]">
          <div className="text-xs font-medium uppercase tracking-wider text-[var(--ink-tertiary)] mb-2">
            Accepted at this point
          </div>
          <div className="flex flex-wrap gap-2">
            {station.accepted_types.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded bg-[var(--signal-green-soft)] text-[var(--signal-green)] border border-[var(--signal-green-border)]"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {TYPE_LABELS[t] || t}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--line)] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <Clock className="w-4 h-4 text-[var(--ink-tertiary)] shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[var(--ink-tertiary)]">Next collection</div>
              <div className="font-mono-tabular font-medium text-[var(--ink)]">
                {station.next_collection}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <UserCheck className="w-4 h-4 text-[var(--ink-tertiary)] shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[var(--ink-tertiary)]">Operating owner</div>
              <div className="font-medium text-[var(--ink)]">
                {station.operator_name}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <Phone className="w-4 h-4 text-[var(--ink-tertiary)] shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[var(--ink-tertiary)]">Help desk</div>
              <div className="font-mono-tabular font-medium text-[var(--ink)]">
                {station.operator_phone}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

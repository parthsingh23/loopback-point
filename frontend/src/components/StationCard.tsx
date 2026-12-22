import Link from "next/link";
import { ArrowRight, Clock, Footprints } from "lucide-react";
import type { Station } from "@/lib/types";
import { CapacityMeter } from "./CapacityMeter";
import { StatusBadge } from "./StatusBadge";

export function StationCard({ station }: { station: Station }) {
  const unavailable =
    station.effective_status === "full" ||
    station.effective_status === "closed";

  return (
    <Link
      href={`/stations/${station.id}`}
      className={`group block bg-[var(--surface)] border rounded-lg p-5 transition-colors ${
        unavailable
          ? "border-[var(--signal-red-border)] hover:border-[var(--signal-red)]"
          : "border-[var(--line)] hover:border-[var(--signal-green)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[17px] font-semibold text-[var(--ink)] tracking-tight leading-snug">
            {station.name}
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5 truncate">
            {station.location}
          </p>
        </div>
        <StatusBadge status={station.effective_status} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-1.5 font-mono-tabular">
          <Footprints className="w-3.5 h-3.5 text-[var(--ink-tertiary)]" aria-hidden="true" />
          {station.distance_label} ({station.distance_meters}m)
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono-tabular">
          <Clock className="w-3.5 h-3.5 text-[var(--ink-tertiary)]" aria-hidden="true" />
          {station.hours}
        </span>
        <span className="px-2 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink)] font-medium">
          {station.route_tag}
        </span>
      </div>

      <div className="mt-4">
        <CapacityMeter
          capacity={station.capacity}
          maxCapacity={station.max_capacity}
          pct={station.capacity_pct}
          status={station.effective_status}
        />
      </div>

      <div className="mt-4 pt-3.5 border-t border-[var(--line)] flex items-center justify-between text-sm font-medium">
        <span
          className={
            unavailable
              ? "text-[var(--signal-red)]"
              : "text-[var(--signal-green)]"
          }
        >
          {unavailable
            ? "Unavailable — see alternate point"
            : "Check rules & return container"}
        </span>
        <ArrowRight
          className="w-4 h-4 text-[var(--ink-tertiary)] transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

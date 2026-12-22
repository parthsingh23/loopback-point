import Link from "next/link";
import { AlertCircle, ArrowRight, Bell, CheckCircle2 } from "lucide-react";
import type { ReturnOutcome } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface OutcomeBannerProps {
  outcome: ReturnOutcome;
  onReset: () => void;
}

export function OutcomeBanner({ outcome, onReset }: OutcomeBannerProps) {
  if (outcome.accepted) {
    return (
      <section className="space-y-4">
        <div className="rounded-lg border border-[var(--signal-green-border)] bg-[var(--signal-green-soft)] p-6">
          <div className="flex items-start gap-3.5">
            <CheckCircle2
              className="w-7 h-7 text-[var(--signal-green)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-xl font-bold text-[var(--ink)]">
                Return accepted
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed">
                {outcome.message}
              </p>
              {outcome.reference_code && (
                <div className="mt-3 inline-block font-mono-tabular text-sm font-semibold px-3 py-1 rounded bg-[var(--surface)] border border-[var(--signal-green-border)] text-[var(--signal-green)]">
                  REF: {outcome.reference_code}
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[var(--signal-green-border)] grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-[var(--ink-secondary)]">Updated bin count</div>
              <div className="font-mono-tabular text-sm font-semibold text-[var(--ink)] mt-0.5">
                {outcome.station.capacity} / {outcome.station.max_capacity} slots
              </div>
            </div>
            <div>
              <div className="text-[var(--ink-secondary)]">Next collection</div>
              <div className="font-mono-tabular text-sm font-semibold text-[var(--ink)] mt-0.5">
                {outcome.station.next_collection}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-[var(--signal-green)] hover:bg-[var(--signal-green-hover)] text-white text-sm font-semibold transition-colors"
          >
            Back to return points
          </Link>
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-[var(--ink)] text-sm font-medium cursor-pointer"
          >
            Return another
          </button>
          <Link
            href="/reminders"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-[var(--ink)] text-sm font-medium"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            Optional reminder
          </Link>
        </div>
      </section>
    );
  }

  // Unavailable / recovery state
  const isClosed = outcome.outcome_type === "station_closed";
  return (
    <section className="space-y-4">
      <div
        role="alert"
        className="rounded-lg border border-[var(--signal-red-border)] bg-[var(--signal-red-soft)] p-6"
      >
        <div className="flex items-start gap-3.5">
          <AlertCircle
            className="w-7 h-7 text-[var(--signal-red)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-xl font-bold text-[var(--ink)]">
              {isClosed ? "Station closed" : "Station full"} — return not accepted
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed">
              {outcome.message} Do not leave your container outside the bin.
            </p>
          </div>
        </div>
      </div>

      {outcome.alternate_station && (
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[var(--ink-tertiary)] mb-2">
            Nearest open alternate point
          </div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[var(--ink)]">
                {outcome.alternate_station.name}
              </h3>
              <p className="text-xs font-mono-tabular text-[var(--ink-secondary)] mt-0.5">
                {outcome.alternate_station.distance_label} ({outcome.alternate_station.distance_meters}m) ·{" "}
                {outcome.alternate_station.hours}
              </p>
            </div>
            <StatusBadge status={outcome.alternate_station.effective_status} />
          </div>
          <Link
            href={`/stations/${outcome.alternate_station.id}`}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--signal-green)] hover:bg-[var(--signal-green-hover)] text-white text-sm font-semibold transition-colors"
          >
            Open alternate station
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}

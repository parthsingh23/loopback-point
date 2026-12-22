"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, RefreshCw, ShieldCheck } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { ReminderItem, Station } from "@/lib/types";
import { EmptyState } from "@/components/EmptyState";
import { StationCard } from "@/components/StationCard";

type FilterKey = "all" | "open" | "route";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All points" },
  { key: "open", label: "Open now" },
  { key: "route", label: "On my route" },
];

export default function DiscoverPage() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [stations, setStations] = useState<Station[]>([]);
  const [activeReminder, setActiveReminder] = useState<ReminderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData(selectedFilter: FilterKey) {
    setLoading(true);
    setError(null);
    try {
      const [stationRows, reminderRows] = await Promise.all([
        api.getStations(selectedFilter),
        api.getReminders().catch(() => []),
      ]);
      setStations(stationRows);
      setActiveReminder(reminderRows.find((r) => !r.paused) ?? null);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load return points from the API."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData(filter);
  }, [filter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[var(--signal-green)] font-medium">
            Step 1 of 4 · Discover
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] mt-1">
            Nearby return points
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1.5 max-w-xl">
            Drop off empty reusable containers along a trip you already make. No app download or account required.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadData(filter)}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-2 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-xs font-medium text-[var(--ink)] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Refresh status
        </button>
      </section>

      {/* Active reminder strip */}
      {activeReminder && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--line)] border-l-4 border-l-[var(--signal-green)]">
          <div className="flex items-center gap-2.5 text-sm">
            <Bell className="w-4 h-4 text-[var(--signal-green)] shrink-0" aria-hidden="true" />
            <span>
              Reminder set for{" "}
              <strong className="font-semibold text-[var(--ink)]">
                {activeReminder.trigger_label}
              </strong>{" "}
              at {activeReminder.station_name} (
              <span className="font-mono-tabular">{activeReminder.preferred_time}</span>)
            </span>
          </div>
          <Link
            href="/reminders"
            className="text-xs font-semibold text-[var(--signal-green)] hover:underline whitespace-nowrap"
          >
            Manage
          </Link>
        </div>
      )}

      {/* Filter bar + privacy notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5" role="tablist" aria-label="Filter stations">
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.key)}
                className={`px-3.5 py-1.5 rounded-md text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                    : "bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--line)] hover:border-[var(--line-strong)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-tertiary)]">
          <ShieldCheck className="w-4 h-4 text-[var(--signal-green)]" aria-hidden="true" />
          Live data from FastAPI · Anonymous use
        </p>
      </div>

      {/* States */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-48 rounded-lg border border-[var(--line)] bg-[var(--surface)] animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          title="Could not reach the backend API"
          description={`${error} Make sure the FastAPI server is running on port 8000.`}
          action={
            <button
              type="button"
              onClick={() => void loadData(filter)}
              className="px-4 py-2 rounded-md bg-[var(--signal-green)] text-white text-sm font-semibold cursor-pointer"
            >
              Try again
            </button>
          }
        />
      ) : stations.length === 0 ? (
        <EmptyState
          title="No stations match this filter"
          description="Try showing all return points to see nearby locations and their opening hours."
          action={
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="px-4 py-2 rounded-md bg-[var(--ink)] text-white text-sm font-medium cursor-pointer"
            >
              Show all points
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stations.map((station) => (
            <StationCard key={station.id} station={station} />
          ))}
        </div>
      )}
    </div>
  );
}

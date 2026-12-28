"use client";

import { useState } from "react";
import {
  ArrowRight,
  Bell,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { CapacityBar } from "@/components/ui/CapacityBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ACCEPTED_ITEM_FILTERS } from "@/data/mockData";
import {
  getCapacityPct,
  getEffectiveStatus,
  getStation,
} from "@/lib/stations";
import type {
  ReminderSettings,
  Station,
  StationFilter,
} from "@/types/loopback";

interface DiscoverScreenProps {
  stations: Station[];
  filter: StationFilter;
  returnsCount: number;
  reminder: ReminderSettings;
  onFilterChange: (filter: StationFilter) => void;
  onOpenStation: (stationId: string) => void;
  onGoReminders: () => void;
}

export function DiscoverScreen({
  stations,
  filter,
  returnsCount,
  reminder,
  onFilterChange,
  onOpenStation,
  onGoReminders,
}: DiscoverScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [itemFilter, setItemFilter] = useState<string>("All Items");

  const openStationsCount = stations.filter((s) => {
    const eff = getEffectiveStatus(s);
    return eff === "open" || eff === "near-full";
  }).length;

  const routeStationsCount = stations.filter((s) => s.onRoute).length;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = stations.filter((st) => {
    const eff = getEffectiveStatus(st);
    if (filter === "open" && eff !== "open" && eff !== "near-full") return false;
    if (filter === "route" && !st.onRoute) return false;
    if (itemFilter !== "All Items" && !st.accepted.includes(itemFilter)) {
      return false;
    }
    if (normalizedQuery) {
      const hay = `${st.name} ${st.location} ${st.routeTag}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });

  const activeRemStation = getStation(stations, reminder.stationId);
  const reminderTimeText =
    reminder.trigger === "Custom day & time"
      ? `${reminder.customDay} at ${reminder.customTime}`
      : `${reminder.trigger} (${reminder.customTime})`;

  const filterTabs: { id: StationFilter; label: string; count: number }[] = [
    { id: "all", label: "All Points", count: stations.length },
    { id: "open", label: "Open Now", count: openStationsCount },
    { id: "route", label: "On My Route", count: routeStationsCount },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 p-6 text-white shadow-sm sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-3 lg:items-center">
          <div className="space-y-4 lg:col-span-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-xs font-medium text-teal-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              No app download or account required
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Return reusable packaging along your everyday route
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-teal-100/90 sm:text-base">
              Find an open LoopBack drop-off point near you, check container
              eligibility before you walk over, and confirm your return in
              seconds.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 lg:grid-cols-1 xl:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-sm">
              <div className="text-2xl font-bold">{openStationsCount}</div>
              <div className="mt-0.5 text-xs text-teal-100/80">Open Now</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-sm">
              <div className="text-2xl font-bold">{stations.length}</div>
              <div className="mt-0.5 text-xs text-teal-100/80">
                Pilot Points
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-sm">
              <div className="text-2xl font-bold">{returnsCount}</div>
              <div className="mt-0.5 text-xs text-teal-100/80">
                Your Returns
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Reminder Strip */}
      {reminder.enabled && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 px-5 py-3.5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-teal-700 text-white">
              <Bell className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Reminder {reminder.paused ? "paused" : "active"}:{" "}
                {reminderTimeText}
              </p>
              <p className="text-xs text-slate-600">
                Linked to {activeRemStation.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoReminders}
            className="self-start rounded-lg border border-teal-300 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 sm:self-center"
          >
            Edit Reminder
          </button>
        </div>
      )}

      {/* Stations Section Header + Filters */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Nearby Locations
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              LoopBack Return Points
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter return points"
            className="inline-flex flex-wrap gap-2"
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onFilterChange(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-teal-700 bg-teal-700 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-800"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Item Filter Bar (Version 2) */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by station name, landmark, or route..."
              aria-label="Search return points"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="itemFilter"
              className="shrink-0 text-xs font-semibold text-slate-600"
            >
              Accepts:
            </label>
            <select
              id="itemFilter"
              value={itemFilter}
              onChange={(e) => setItemFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20 sm:w-auto"
            >
              {ACCEPTED_ITEM_FILTERS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Station Grid */}
        {filtered.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((st) => {
              const eff = getEffectiveStatus(st);
              const pct = getCapacityPct(st);
              const unavailable = eff === "full" || eff === "closed";

              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onOpenStation(st.id)}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    unavailable
                      ? "border-rose-200 bg-rose-50/30 hover:border-rose-300"
                      : "border-slate-200 bg-white hover:border-teal-400"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-800">
                          {st.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          {st.distance}
                        </p>
                      </div>
                      <StatusBadge status={eff} />
                    </div>

                    <p className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      {st.hours} · Next pickup: {st.nextCollection}
                    </p>

                    <CapacityBar
                      current={st.capacity}
                      max={st.maxCapacity}
                      pct={pct}
                      status={eff}
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          st.onRoute
                            ? "border-teal-200 bg-teal-50 text-teal-800"
                            : "border-slate-200 bg-slate-50 text-slate-600"
                        }`}
                      >
                        {st.routeTag}
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {st.accepted.length} item types
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 group-hover:translate-x-0.5 transition-transform">
                      {unavailable ? "See alternate" : "Check & drop off"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No stations match your current search or filters.
            </p>
            <button
              type="button"
              onClick={() => {
                onFilterChange("all");
                setSearchQuery("");
                setItemFilter("All Items");
              }}
              className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-800"
            >
              Reset search &amp; filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

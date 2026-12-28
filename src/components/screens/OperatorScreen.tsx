"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { CapacityBar } from "@/components/ui/CapacityBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getCapacityPct, getEffectiveStatus } from "@/lib/stations";
import type { IssueReport, Station } from "@/types/loopback";

interface OperatorScreenProps {
  stations: Station[];
  issues: IssueReport[];
  onAction: (
    stationId: string,
    action: "collect" | "full" | "closed" | "open",
  ) => void;
  onResolveIssue: (issueId: string) => void;
}

export function OperatorScreen({
  stations,
  issues,
  onAction,
  onResolveIssue,
}: OperatorScreenProps) {
  const [issueFilter, setIssueFilter] = useState<"open" | "resolved" | "all">(
    "all",
  );

  const openStationsCount = stations.filter((s) => {
    const eff = getEffectiveStatus(s);
    return eff === "open" || eff === "near-full";
  }).length;
  const fullCount = stations.filter(
    (s) => getEffectiveStatus(s) === "full",
  ).length;
  const openIssuesCount = issues.filter((i) => !i.resolved).length;
  const resolvedIssuesCount = issues.length - openIssuesCount;
  const filteredIssues = issues.filter((i) => {
    if (issueFilter === "open") return !i.resolved;
    if (issueFilter === "resolved") return i.resolved;
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Step 5 · Operator Role
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Site Operator Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Update bin statuses, log collections, and resolve reports. Changes
          reflect immediately in the customer view.
        </p>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-3xl font-extrabold text-slate-900">
            {stations.length}
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-500">
            Pilot Points
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-3xl font-extrabold text-emerald-600">
            {openStationsCount}
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-500">
            Accepting Returns
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div
            className={`text-3xl font-extrabold ${
              fullCount > 0 ? "text-rose-600" : "text-emerald-600"
            }`}
          >
            {fullCount}
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-500">
            Full Bins
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div
            className={`text-3xl font-extrabold ${
              openIssuesCount > 0 ? "text-amber-600" : "text-emerald-600"
            }`}
          >
            {openIssuesCount}
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-500">
            Open Issues
          </div>
        </div>
      </section>

      {/* Main Content Split */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Stations Control Grid */}
        <section className="space-y-4 lg:col-span-8">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Station Status &amp; Collection
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {stations.map((st) => {
              const eff = getEffectiveStatus(st);
              const pct = getCapacityPct(st);

              return (
                <div
                  key={st.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {st.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {st.operatorName} · {st.nextCollection}
                        </p>
                      </div>
                      <StatusBadge status={eff} />
                    </div>

                    <CapacityBar
                      current={st.capacity}
                      max={st.maxCapacity}
                      pct={pct}
                      status={eff}
                      labelPrefix="Fill level"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => onAction(st.id, "collect")}
                      className="flex-1 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 whitespace-nowrap"
                    >
                      Log Collection (0%)
                    </button>
                    {st.status === "full" ? (
                      <button
                        type="button"
                        onClick={() => onAction(st.id, "open")}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Reopen
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAction(st.id, "full")}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        Mark Full
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onAction(
                          st.id,
                          st.status === "closed" ? "open" : "closed",
                        )
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      {st.status === "closed" ? "Set Open" : "Close"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* User Issue Reports */}
        <section className="space-y-4 lg:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              User Issue Reports
            </h2>
            <div
              role="group"
              aria-label="Filter issue reports"
              className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold"
            >
              {(
                [
                  { id: "open" as const, label: `Open (${openIssuesCount})` },
                  {
                    id: "resolved" as const,
                    label: `Done (${resolvedIssuesCount})`,
                  },
                  { id: "all" as const, label: `All (${issues.length})` },
                ]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIssueFilter(tab.id)}
                  className={`rounded-full px-2.5 py-1 transition ${
                    issueFilter === tab.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          {filteredIssues.length > 0 ? (
            <div className="space-y-3">
              {filteredIssues.map((iss) => (
                <div
                  key={iss.id}
                  className={`rounded-2xl border bg-white p-4 shadow-sm ${
                    iss.resolved
                      ? "border-slate-200 opacity-75"
                      : "border-l-4 border-slate-200 border-l-amber-500"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-slate-900">
                      {iss.stationName}
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        iss.resolved
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {iss.resolved ? "Resolved" : "Open"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    {iss.type}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {iss.note}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                    <span>
                      {iss.id} · {iss.createdAt}
                    </span>
                    {!iss.resolved && (
                      <button
                        type="button"
                        onClick={() => onResolveIssue(iss.id)}
                        className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">
              {issueFilter === "all"
                ? "No user-reported issues right now."
                : `No ${issueFilter} issues right now.`}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

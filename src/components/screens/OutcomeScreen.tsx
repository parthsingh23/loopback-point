"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  findAlternateOpenStation,
  getEffectiveStatus,
  getStation,
} from "@/lib/stations";
import type { IssueReport, ReturnOutcome, ReturnRecord, Station } from "@/types/loopback";

interface OutcomeScreenProps {
  outcome: ReturnOutcome;
  stations: Station[];
  returnsCount: number;
  returnHistory: ReturnRecord[];
  lastReportedIssue: IssueReport | null;
  onGoDiscover: () => void;
  onGoStation: () => void;
  onGoReminders: () => void;
  onRouteAlternate: (stationId: string) => void;
  onReportIssue: (type: string, note: string) => void;
  onClearReportedIssue: () => void;
  onRecoveryReminder: () => void;
}

export function OutcomeScreen({
  outcome,
  stations,
  returnsCount,
  returnHistory,
  lastReportedIssue,
  onGoDiscover,
  onGoStation,
  onGoReminders,
  onRouteAlternate,
  onReportIssue,
  onClearReportedIssue,
  onRecoveryReminder,
}: OutcomeScreenProps) {
  const [issueType, setIssueType] = useState("Bin Full / Overflow");
  const [issueNote, setIssueNote] = useState("");
  const station = getStation(stations, outcome.stationId);

  if (outcome.type === "success") {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Step 3 · Return Confirmed
        </p>

        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-emerald-100/70 p-8 text-center shadow-sm">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
            Return Accepted!
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-700 sm:text-base">
            <strong>
              {outcome.quantity ?? 1} × {outcome.itemLabel}
            </strong>{" "}
            logged at <strong>{station.name}</strong>. Continue your trip
            without carrying empty containers.
          </p>
          {outcome.code && (
            <div className="mt-5 inline-flex items-center rounded-full border border-dashed border-emerald-600 bg-white px-4 py-1.5 font-mono text-sm font-bold text-emerald-800">
              Ref: {outcome.code}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">Return Summary</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Station
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {station.name}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Bin Updated
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {station.capacity}/{station.maxCapacity} slots
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Session Returns
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {returnsCount} container{returnsCount === 1 ? "" : "s"}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Next Pickup
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {station.nextCollection}
              </dd>
            </div>
          </dl>
        </div>

        {returnHistory.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">
              Recent Returns (This Session)
            </h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {returnHistory.slice(0, 5).map((rec) => (
                <li
                  key={rec.code}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-900">
                      {rec.quantity} × {rec.itemLabel}
                    </span>
                    <span className="text-slate-500">
                      {" "}
                      · {rec.stationName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">{rec.createdAt}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-700">
                      {rec.code}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onGoDiscover}
            className="flex-1 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
          >
            Done · Back to Return Points
          </button>
          <button
            type="button"
            onClick={onGoStation}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-800"
          >
            Return Another
          </button>
          <button
            type="button"
            onClick={onGoReminders}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-800"
          >
            Set Reminder
          </button>
        </div>
      </div>
    );
  }

  const alternate = findAlternateOpenStation(stations, station.id);
  const reasonLabel =
    outcome.type === "closed" ? "Temporarily Closed" : "Station Full";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReportIssue(issueType, issueNote);
    setIssueNote("");
  };

  return (
    <div className="space-y-6">
      <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
        Step 3 · Recovery Path
      </p>

      <div className="rounded-3xl border border-rose-200 bg-gradient-to-b from-rose-50 to-rose-100/70 p-7 text-center shadow-sm sm:p-8">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-rose-600 text-white shadow-md shadow-rose-600/20">
          <AlertCircle className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {reasonLabel} — Not Accepted
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-700 sm:text-base">
          <strong>{station.name}</strong> cannot take returns right now. Do{" "}
          <strong>not</strong> leave your container outside the bin.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Alternate Open Point */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Nearest Open Alternate Point
          </h2>

          {alternate ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {alternate.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {alternate.distance} · {alternate.hours}
                    </p>
                  </div>
                  <StatusBadge status={getEffectiveStatus(alternate)} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRouteAlternate(alternate.id)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
              >
                Route to {alternate.name}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              All nearby pilot points are currently unavailable. Please keep
              your container and set a follow-up reminder.
            </div>
          )}

          <div className="border-t border-slate-100 pt-4 space-y-2.5">
            <button
              type="button"
              onClick={onRecoveryReminder}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-800"
            >
              Set Follow-up Reminder for Next Trip
            </button>
            <button
              type="button"
              onClick={onGoDiscover}
              className="inline-flex w-full items-center justify-center gap-1.5 py-2 text-sm font-semibold text-teal-700 transition hover:text-teal-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to all return points
            </button>
          </div>
        </section>

        {/* Right: Issue Report Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Report Issue to Operator
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Notify <strong>{station.operatorName}</strong> (
            {station.operatorPhone}). Reports appear live in the{" "}
            <span className="font-semibold">Operator</span> dashboard.
          </p>

          {lastReportedIssue ? (
            <div className="mt-4 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold">
                    Report submitted ({lastReportedIssue.id})
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-900">
                    <strong>{lastReportedIssue.type}</strong> for{" "}
                    {lastReportedIssue.stationName} is now visible in the{" "}
                    <span className="font-semibold">Operator</span> dashboard.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClearReportedIssue}
                className="rounded-lg border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                Submit another report
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="issueType"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  What happened?
                </label>
                <select
                  id="issueType"
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  <option value="Bin Full / Overflow">
                    Bin is full / cannot close slot
                  </option>
                  <option value="Station Closed Early">
                    Station locked or closed during open hours
                  </option>
                  <option value="Signage Unclear">
                    Signage damaged or unclear
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="issueNote"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Optional note
                </label>
                <textarea
                  id="issueNote"
                  rows={3}
                  value={issueNote}
                  onChange={(e) => setIssueNote(e.target.value)}
                  placeholder="e.g., Slot looks jammed near east exit"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl border border-slate-300 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Send Report to Operator
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Bell, ShieldCheck } from "lucide-react";
import { DAY_OPTIONS, REMINDER_TRIGGERS } from "@/data/mockData";
import { getStation } from "@/lib/stations";
import type { ReminderSettings, Station } from "@/types/loopback";

interface RemindersScreenProps {
  reminder: ReminderSettings;
  stations: Station[];
  onTriggerChange: (trigger: string) => void;
  onSave: (stationId: string, customTime: string, customDay?: string) => void;
  onTogglePause: () => void;
  onDelete: () => void;
}

export function RemindersScreen({
  reminder,
  stations,
  onTriggerChange,
  onSave,
  onTogglePause,
  onDelete,
}: RemindersScreenProps) {
  const [stationId, setStationId] = useState(reminder.stationId);
  const [customDay, setCustomDay] = useState(reminder.customDay);
  const [customTime, setCustomTime] = useState(reminder.customTime);

  useEffect(() => {
    setStationId(reminder.stationId);
    setCustomDay(reminder.customDay);
    setCustomTime(reminder.customTime);
  }, [reminder.stationId, reminder.customDay, reminder.customTime]);

  const previewStation = getStation(stations, stationId);
  const isCustom = reminder.trigger === "Custom day & time";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(stationId, customTime, customDay);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Step 4 · Optional Reminder
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Routine Return Reminder
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Completely optional and opt-in. Pair your container return with an
          errand or trip you are already making.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Reminder Configuration Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7"
        >
          <div>
            <span className="mb-2 block text-xs font-bold text-slate-700">
              When should we remind you?
            </span>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {REMINDER_TRIGGERS.map((trigger) => {
                const active = reminder.trigger === trigger;
                return (
                  <button
                    key={trigger}
                    type="button"
                    onClick={() => onTriggerChange(trigger)}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                      active
                        ? "border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {trigger}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`grid gap-4 ${isCustom ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            <div>
              <label
                htmlFor="remStation"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Preferred LoopBack Point
              </label>
              <select
                id="remStation"
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.distance})
                  </option>
                ))}
              </select>
            </div>

            {isCustom && (
              <div>
                <label
                  htmlFor="remDay"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Preferred Day
                </label>
                <select
                  id="remDay"
                  value={customDay}
                  onChange={(e) => setCustomDay(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  {DAY_OPTIONS.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="remTime"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Preferred Time
              </label>
              <input
                type="time"
                id="remTime"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
            >
              {reminder.enabled ? "Update Reminder" : "Save Optional Reminder"}
            </button>
            {reminder.enabled && (
              <>
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {reminder.paused ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  Opt Out
                </button>
              </>
            )}
          </div>
        </form>

        {/* Right: Preview & Privacy */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Bell className="h-4 w-4 text-teal-700" />
              Live Notification Preview
            </h2>
            <div
              className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${
                reminder.enabled
                  ? reminder.paused
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wide opacity-80">
                {reminder.enabled
                  ? reminder.paused
                    ? "Paused"
                    : "Saved & Active"
                  : "Draft Preview"}
              </p>
              <p className="mt-1.5 italic">
                &ldquo;Don&apos;t forget your rinsed container{" "}
                {isCustom ? (
                  <>
                    on <strong>{customDay}</strong> at{" "}
                    <strong>{customTime}</strong>
                  </>
                ) : (
                  <>
                    on your <strong>{reminder.trigger}</strong> ({customTime})
                  </>
                )}{" "}
                near <strong>{previewStation.name}</strong>.&rdquo;
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-5 text-sm text-teal-950">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
            <div>
              <p className="font-bold">Privacy-first by design</p>
              <p className="mt-1 text-xs leading-relaxed text-teal-900/90">
                No phone number, email, or account is stored in this demo.
                Reminders stay locally inside your browser&apos;s{" "}
                <code className="rounded bg-white/80 px-1 py-0.5 text-[11px]">
                  localStorage
                </code>
                .
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

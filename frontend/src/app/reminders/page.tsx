"use client";

import { useEffect, useState } from "react";
import { Bell, Pause, Play, ShieldCheck, Trash2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { ReminderItem, ReminderTrigger, Station } from "@/lib/types";
import { EmptyState } from "@/components/EmptyState";

const TRIGGERS: ReminderTrigger[] = [
  "Next grocery trip",
  "Tomorrow morning",
  "Weekend errand",
  "Custom time",
];

export default function RemindersPage() {
  const [stations, setStations] = useState<Station[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [stationId, setStationId] = useState("central-market");
  const [trigger, setTrigger] = useState<ReminderTrigger>("Next grocery trip");
  const [preferredTime, setPreferredTime] = useState("18:30");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [stList, remList] = await Promise.all([
        api.getStations("all"),
        api.getReminders(),
      ]);
      setStations(stList);
      setReminders(remList);
      if (stList.length > 0 && !stList.some((s) => s.id === stationId)) {
        setStationId(stList[0].id);
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load reminders."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const created = await api.createReminder(stationId, trigger, preferredTime);
      setReminders((prev) => [created, ...prev]);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not save reminder."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePause(item: ReminderItem) {
    try {
      const updated = await api.updateReminder(item.id, { paused: !item.paused });
      setReminders((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r))
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Update failed.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteReminder(id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="border-b border-[var(--line)] pb-5">
        <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[var(--signal-green)] font-medium">
          Optional &amp; Opt-In
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] mt-1">
          Routine reminders
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1.5 max-w-xl">
          Tie your container return to an errand you already plan to make. Completely optional — no phone number or email required.
        </p>
      </section>

      <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-[var(--signal-green-soft)] border border-[var(--signal-green-border)] text-sm text-[var(--signal-green)]">
        <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>
          Privacy note: reminders in this prototype are stored anonymously in SQLite without personal contact info.
        </span>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-[var(--signal-red)]">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="md:col-span-3 bg-[var(--surface)] border border-[var(--line)] rounded-lg p-5 space-y-4"
        >
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Create a routine reminder
          </h2>

          <div>
            <span className="block text-xs font-medium text-[var(--ink-secondary)] mb-2">
              When should we remind you?
            </span>
            <div className="grid grid-cols-2 gap-2">
              {TRIGGERS.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setTrigger(label)}
                  className={`px-3 py-2.5 rounded-md border text-sm font-medium text-left transition-colors cursor-pointer ${
                    trigger === label
                      ? "bg-[var(--signal-green-soft)] border-[var(--signal-green)] text-[var(--signal-green)]"
                      : "bg-[var(--surface)] border-[var(--line)] text-[var(--ink-secondary)] hover:border-[var(--line-strong)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="rem-station"
                className="block text-xs font-medium text-[var(--ink-secondary)] mb-1"
              >
                Preferred return point
              </label>
              <select
                id="rem-station"
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-sm text-[var(--ink)]"
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rem-time"
                className="block text-xs font-medium text-[var(--ink-secondary)] mb-1"
              >
                Preferred time
              </label>
              <input
                id="rem-time"
                type="time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-sm font-mono-tabular text-[var(--ink)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || stations.length === 0}
            className="px-5 py-2.5 rounded-md bg-[var(--signal-green)] hover:bg-[var(--signal-green-hover)] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : "Save optional reminder"}
          </button>
        </form>

        <section className="md:col-span-2 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            Saved reminders ({reminders.length})
          </h2>

          {loading ? (
            <div className="h-28 rounded-lg bg-[var(--surface)] border border-[var(--line)] animate-pulse" />
          ) : reminders.length === 0 ? (
            <EmptyState
              title="No active reminders"
              description="Reminders are optional. Create one on the left if you want a gentle nudge before your next trip."
            />
          ) : (
            reminders.map((rem) => (
              <div
                key={rem.id}
                className={`bg-[var(--surface)] border rounded-lg p-4 space-y-3 ${
                  rem.paused ? "border-[var(--line)] opacity-75" : "border-[var(--signal-green-border)]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <Bell
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        rem.paused ? "text-[var(--ink-tertiary)]" : "text-[var(--signal-green)]"
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-sm font-semibold text-[var(--ink)]">
                        {rem.trigger_label}
                      </div>
                      <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                        {rem.station_name} ·{" "}
                        <span className="font-mono-tabular">{rem.preferred_time}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink-secondary)]">
                    {rem.paused ? "Paused" : "Active"}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => void handleTogglePause(rem)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-xs font-medium text-[var(--ink)] cursor-pointer"
                  >
                    {rem.paused ? (
                      <>
                        <Play className="w-3.5 h-3.5" aria-hidden="true" /> Resume
                      </>
                    ) : (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" /> Pause
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(rem.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--signal-red-border)] bg-[var(--signal-red-soft)] text-xs font-medium text-[var(--signal-red)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Opt out
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, LogOut, RefreshCw } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { IssueItem, OperatorOverview, Station, StationStatus } from "@/lib/types";
import { CapacityMeter } from "@/components/CapacityMeter";
import { EmptyState } from "@/components/EmptyState";
import { OperatorUnlock } from "@/components/OperatorUnlock";
import { StatusBadge } from "@/components/StatusBadge";

const TOKEN_STORAGE_KEY = "loopback_operator_token";

export default function OperatorPage() {
  const [token, setToken] = useState<string | null>(null);
  const [overview, setOverview] = useState<OperatorOverview | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (saved) setToken(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const loadDashboard = useCallback(async (activeToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const [ov, stList, issList] = await Promise.all([
        api.getOperatorOverview(activeToken),
        api.getStations("all"),
        api.getOperatorIssues(activeToken),
      ]);
      setOverview(ov);
      setStations(stList);
      setIssues(issList);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        return;
      }
      setError(
        err instanceof ApiError ? err.message : "Could not load operator data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) void loadDashboard(token);
  }, [token, loadDashboard]);

  function handleUnlocked(newToken: string) {
    try {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    } catch {
      // ignore
    }
    setToken(newToken);
  }

  function handleLock() {
    try {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setToken(null);
    setOverview(null);
    setIssues([]);
  }

  async function handleCollect(stationId: string) {
    if (!token) return;
    setBusyId(stationId);
    try {
      await api.logCollection(token, stationId);
      await loadDashboard(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatus(stationId: string, status: StationStatus) {
    if (!token) return;
    setBusyId(stationId);
    try {
      await api.updateStationStatus(token, stationId, status);
      await loadDashboard(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleResolveIssue(issueId: string) {
    if (!token) return;
    setBusyId(issueId);
    try {
      await api.resolveIssue(token, issueId);
      await loadDashboard(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not resolve issue.");
    } finally {
      setBusyId(null);
    }
  }

  if (!token) {
    return <OperatorUnlock onUnlocked={handleUnlocked} />;
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[var(--signal-green)] font-medium">
            Protected Role · Site Owner
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] mt-1">
            Operator console
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Changes update public return-point availability immediately.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadDashboard(token)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLock}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Lock
          </button>
        </div>
      </section>

      {error && (
        <p role="alert" className="text-sm font-medium text-[var(--signal-red)]">
          {error}
        </p>
      )}

      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Open points", value: overview.open_stations, accent: "text-[var(--signal-green)]" },
            { label: "Full bins", value: overview.full_stations, accent: overview.full_stations > 0 ? "text-[var(--signal-red)]" : "text-[var(--ink)]" },
            { label: "Open issues", value: overview.open_issues, accent: overview.open_issues > 0 ? "text-[var(--signal-amber)]" : "text-[var(--ink)]" },
            { label: "Returns logged", value: overview.total_returns_logged, accent: "text-[var(--ink)]" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[var(--surface)] border border-[var(--line)] rounded-lg p-4"
            >
              <div className={`font-mono-tabular text-2xl font-bold ${stat.accent}`}>
                {stat.value}
              </div>
              <div className="text-xs text-[var(--ink-secondary)] mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ink-tertiary)]">
          Stations &amp; collections
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stations.map((st) => (
            <div
              key={st.id}
              className="bg-[var(--surface)] border border-[var(--line)] rounded-lg p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[var(--ink)]">
                    {st.name}
                  </h3>
                  <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                    {st.operator_name} · Next: {st.next_collection}
                  </p>
                </div>
                <StatusBadge status={st.effective_status} />
              </div>

              <CapacityMeter
                capacity={st.capacity}
                maxCapacity={st.max_capacity}
                pct={st.capacity_pct}
                status={st.effective_status}
              />

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={busyId === st.id || loading}
                  onClick={() => void handleCollect(st.id)}
                  className="px-3 py-1.5 rounded-md bg-[var(--signal-green)] hover:bg-[var(--signal-green-hover)] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  Log collection (empty)
                </button>
                {st.status !== "full" ? (
                  <button
                    type="button"
                    disabled={busyId === st.id || loading}
                    onClick={() => void handleStatus(st.id, "full")}
                    className="px-3 py-1.5 rounded-md border border-[var(--signal-red-border)] bg-[var(--signal-red-soft)] text-[var(--signal-red)] text-xs font-medium cursor-pointer disabled:opacity-60"
                  >
                    Mark full
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === st.id || loading}
                    onClick={() => void handleStatus(st.id, "open")}
                    className="px-3 py-1.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] text-xs font-medium cursor-pointer disabled:opacity-60"
                  >
                    Reopen
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === st.id || loading}
                  onClick={() =>
                    void handleStatus(st.id, st.status === "closed" ? "open" : "closed")
                  }
                  className="px-3 py-1.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-secondary)] text-xs font-medium cursor-pointer disabled:opacity-60"
                >
                  {st.status === "closed" ? "Set open" : "Close"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--ink-tertiary)]">
          User issue reports
        </h2>
        {issues.length === 0 ? (
          <EmptyState
            title="No issue reports"
            description="When a user flags a full or closed bin, it will appear here immediately."
          />
        ) : (
          <div className="space-y-2.5">
            {issues.map((iss) => (
              <div
                key={iss.id}
                className={`bg-[var(--surface)] border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  iss.resolved
                    ? "border-[var(--line)] opacity-70"
                    : "border-[var(--signal-amber-border)] border-l-4 border-l-[var(--signal-amber)]"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-[var(--ink)]">
                      {iss.station_name}
                    </span>
                    <span className="font-mono-tabular text-[11px] px-2 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink-secondary)]">
                      {iss.issue_type.replace("_", " ")}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                      {iss.id}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)] mt-1">
                    {iss.note}
                  </p>
                </div>

                {iss.resolved ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--signal-green)] whitespace-nowrap">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Resolved
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === iss.id}
                    onClick={() => void handleResolveIssue(iss.id)}
                    className="self-start sm:self-center px-3.5 py-1.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-xs font-semibold text-[var(--ink)] whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    Mark resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

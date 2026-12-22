"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { ContainerType, ReturnOutcome, Station } from "@/lib/types";
import { ContainerCheck } from "@/components/ContainerCheck";
import { EmptyState } from "@/components/EmptyState";
import { IssueReportForm } from "@/components/IssueReportForm";
import { OutcomeBanner } from "@/components/OutcomeBanner";
import { StationSignage } from "@/components/StationSignage";
import { StatusBadge } from "@/components/StatusBadge";

export default function StationDetailPage() {
  const params = useParams<{ id: string }>();
  const stationId = params?.id ?? "";

  const [station, setStation] = useState<Station | null>(null);
  const [alternate, setAlternate] = useState<Station | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [containerType, setContainerType] = useState<ContainerType>("bowl");
  const [prep, setPrep] = useState({
    is_empty_and_rinsed: true,
    lid_included: true,
    label_visible: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<ReturnOutcome | null>(null);

  const loadStation = useCallback(async () => {
    if (!stationId) return;
    setLoading(true);
    setError(null);
    try {
      const [st, alt] = await Promise.all([
        api.getStation(stationId),
        api.getAlternateStation(stationId).catch(() => null),
      ]);
      setStation(st);
      setAlternate(alt);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load this return point."
      );
    } finally {
      setLoading(false);
    }
  }, [stationId]);

  useEffect(() => {
    setOutcome(null);
    void loadStation();
  }, [loadStation]);

  async function handleDropOff() {
    if (!station) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.submitReturn(station.id, {
        container_type: containerType,
        ...prep,
      });
      setStation(res.station);
      if (res.alternate_station) setAlternate(res.alternate_station);
      setOutcome(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not complete return."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const isUnavailable =
    station?.effective_status === "full" ||
    station?.effective_status === "closed";

  const isAcceptedType =
    containerType !== "single_use" && containerType !== "unrinsed";
  const allPrepChecked =
    prep.is_empty_and_rinsed && prep.lid_included && prep.label_visible;
  const canSubmit = !isUnavailable && isAcceptedType && allPrepChecked && !submitting;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-36 bg-[var(--surface-muted)] rounded animate-pulse" />
        <div className="h-56 bg-[var(--surface)] border border-[var(--line)] rounded-lg animate-pulse" />
      </div>
    );
  }

  if (error || !station) {
    return (
      <EmptyState
        title="Return point unavailable"
        description={error || "This station could not be found."}
        action={
          <Link
            href="/"
            className="inline-flex px-4 py-2 rounded-md bg-[var(--ink)] text-white text-sm font-medium"
          >
            Back to all points
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        All return points
      </Link>

      <StationSignage station={station} />

      {outcome ? (
        <div className="space-y-4">
          <OutcomeBanner
            outcome={outcome}
            onReset={() => {
              setOutcome(null);
              void loadStation();
            }}
          />
          {!outcome.accepted && (
            <IssueReportForm
              stationId={station.id}
              stationName={station.name}
              operatorName={station.operator_name}
              operatorPhone={station.operator_phone}
            />
          )}
        </div>
      ) : isUnavailable ? (
        /* Unexpected situation: station full or closed — clear recovery path */
        <div className="space-y-4">
          <div
            role="alert"
            className="rounded-lg border border-[var(--signal-red-border)] bg-[var(--signal-red-soft)] p-5"
          >
            <h2 className="text-base font-bold text-[var(--signal-red)]">
              This station is currently {station.effective_status} — returns paused
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed">
              We never mark a return complete when a station cannot accept it. Please keep your container and use the nearest open alternate point below.
            </p>
          </div>

          {alternate && (
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-[var(--ink-tertiary)]">
                  Nearest open alternate
                </div>
                <div className="mt-1 flex items-center gap-2.5">
                  <h3 className="text-base font-semibold text-[var(--ink)]">
                    {alternate.name}
                  </h3>
                  <StatusBadge status={alternate.effective_status} />
                </div>
                <p className="text-xs font-mono-tabular text-[var(--ink-secondary)] mt-1">
                  {alternate.distance_label} ({alternate.distance_meters}m) · {alternate.hours}
                </p>
              </div>
              <Link
                href={`/stations/${alternate.id}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[var(--signal-green)] hover:bg-[var(--signal-green-hover)] text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                Use alternate point
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}

          <IssueReportForm
            stationId={station.id}
            stationName={station.name}
            operatorName={station.operator_name}
            operatorPhone={station.operator_phone}
          />
        </div>
      ) : (
        /* Normal flow: check container & confirm drop-off */
        <div className="space-y-4">
          <ContainerCheck
            selectedType={containerType}
            onSelectType={setContainerType}
            prep={prep}
            onChangePrep={(key, value) =>
              setPrep((prev) => ({ ...prev, [key]: value }))
            }
          />

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => void handleDropOff()}
              className="flex-1 sm:flex-none px-6 py-3 rounded-md bg-[var(--signal-green)] hover:bg-[var(--signal-green-hover)] disabled:bg-[#a3a9ae] disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? "Logging return..." : "Confirm container drop-off"}
            </button>
            <span className="text-xs text-[var(--ink-tertiary)]">
              Updates bin count immediately on the server.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

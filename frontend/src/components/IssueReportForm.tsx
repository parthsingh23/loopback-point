"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { IssueType } from "@/lib/types";

interface IssueReportFormProps {
  stationId: string;
  stationName: string;
  operatorName: string;
  operatorPhone: string;
}

export function IssueReportForm({
  stationId,
  stationName,
  operatorName,
  operatorPhone,
}: IssueReportFormProps) {
  const [issueType, setIssueType] = useState<IssueType>("bin_full");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const created = await api.reportIssue(stationId, issueType, note.trim());
      setSubmittedId(created.id);
      setNote("");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not send report. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg p-5">
      <h3 className="text-sm font-semibold text-[var(--ink)]">
        Report an issue at {stationName}
      </h3>
      <p className="text-xs text-[var(--ink-secondary)] mt-1">
        Alerts <span className="font-medium text-[var(--ink)]">{operatorName}</span>{" "}
        (<span className="font-mono-tabular">{operatorPhone}</span>). No personal data required.
      </p>

      {submittedId ? (
        <div className="mt-4 flex items-center gap-2.5 p-3 rounded-md bg-[var(--signal-green-soft)] border border-[var(--signal-green-border)] text-sm text-[var(--signal-green)]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Report logged as <span className="font-mono-tabular font-semibold">{submittedId}</span>. Visible in Operator dashboard.
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="issue-type"
              className="block text-xs font-medium text-[var(--ink-secondary)] mb-1"
            >
              What happened?
            </label>
            <select
              id="issue-type"
              value={issueType}
              onChange={(e) => setIssueType(e.target.value as IssueType)}
              className="w-full px-3 py-2 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-sm text-[var(--ink)]"
            >
              <option value="bin_full">Bin is full / slot jammed</option>
              <option value="closed_early">Closed during listed hours</option>
              <option value="signage_unclear">Signage missing or unclear</option>
              <option value="other">Other issue</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="issue-note"
              className="block text-xs font-medium text-[var(--ink-secondary)] mb-1"
            >
              Short note (optional, max 280 chars)
            </label>
            <textarea
              id="issue-note"
              maxLength={280}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Return slot won't open at east entrance"
              rows={2}
              className="w-full px-3 py-2 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-sm text-[var(--ink)] resize-y"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[var(--signal-red)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-md border border-[var(--line-strong)] bg-[var(--surface-muted)] hover:bg-[#e5e1d8] text-sm font-medium text-[var(--ink)] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Sending report..." : "Send report to operator"}
          </button>
        </form>
      )}
    </div>
  );
}

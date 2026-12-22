"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { api, ApiError } from "@/lib/api";

interface OperatorUnlockProps {
  onUnlocked: (token: string) => void;
}

export function OperatorUnlock({ onUnlocked }: OperatorUnlockProps) {
  const [passcode, setPasscode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!passcode.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const session = await api.operatorLogin(passcode.trim());
      onUnlocked(session.token);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not verify operator passcode."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="max-w-md mx-auto mt-6 bg-[var(--surface)] border border-[var(--line)] rounded-lg p-6">
      <div className="w-10 h-10 rounded-md bg-[var(--surface-muted)] border border-[var(--line)] grid place-items-center mb-4">
        <Lock className="w-5 h-5 text-[var(--ink)]" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold text-[var(--ink)]">
        Operator dashboard
      </h1>
      <p className="text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed">
        Enter the site operator passcode to manage station capacity, log collections, and resolve user-reported issues.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <div>
          <label
            htmlFor="operator-passcode"
            className="block text-xs font-medium text-[var(--ink-secondary)] mb-1"
          >
            Passcode
          </label>
          <input
            id="operator-passcode"
            type="password"
            autoComplete="current-password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter operator passcode"
            required
            className="w-full px-3 py-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-sm text-[var(--ink)]"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[var(--signal-red)]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-md bg-[var(--ink)] hover:bg-[#2a2e33] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Verifying..." : "Unlock dashboard"}
        </button>
      </form>

      <p className="mt-4 pt-4 border-t border-[var(--line)] text-xs text-[var(--ink-tertiary)] leading-relaxed">
        Local demo default: <span className="font-mono-tabular text-[var(--ink)]">loopback-demo-2026</span> (configurable via <span className="font-mono-tabular">LOOPBACK_OPERATOR_PASSCODE</span> in <span className="font-mono-tabular">backend/.env</span>).
      </p>
    </section>
  );
}

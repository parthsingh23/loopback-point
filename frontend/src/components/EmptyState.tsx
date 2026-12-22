import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="border border-dashed border-[var(--line-strong)] bg-[var(--surface)] rounded-lg px-6 py-10 text-center">
      <h3 className="text-base font-semibold text-[var(--ink)]">{title}</h3>
      <p className="text-sm text-[var(--ink-secondary)] mt-1.5 max-w-sm mx-auto">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

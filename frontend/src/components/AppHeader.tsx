"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Return points" },
  { href: "/reminders", label: "Reminders" },
  { href: "/operator", label: "Operator" },
];

export function AppHeader() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/stations/");
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-30 bg-[var(--surface)] border-b border-[var(--line)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[var(--ink)] hover:opacity-85 transition-opacity"
        >
          <span className="w-8 h-8 rounded-md bg-[var(--signal-green)] text-white grid place-items-center shrink-0">
            <RotateCcw className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-semibold tracking-tight text-[15px]">
              LoopBack Point
            </span>
            <span className="text-[11px] text-[var(--ink-tertiary)] mt-0.5 hidden sm:block">
              Neighborhood packaging return
            </span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--signal-green-soft)] text-[var(--signal-green)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <span className="font-mono-tabular text-[11px] font-medium px-2 py-1 rounded border border-[var(--line)] bg-[var(--surface-muted)] text-[var(--ink-secondary)]">
          NO LOGIN
        </span>
      </div>
    </header>
  );
}

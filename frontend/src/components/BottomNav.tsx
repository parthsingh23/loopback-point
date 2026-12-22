"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutGrid, MapPin } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Points", Icon: MapPin },
  { href: "/reminders", label: "Reminders", Icon: Bell },
  { href: "/operator", label: "Operator", Icon: LayoutGrid },
];

export function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/stations/");
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)] border-t border-[var(--line)] h-16 grid grid-cols-3"
    >
      {ITEMS.map(({ href, label, Icon }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              active
                ? "text-[var(--signal-green)]"
                : "text-[var(--ink-tertiary)] hover:text-[var(--ink)]"
            }`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

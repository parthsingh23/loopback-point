"use client";

import { Bell, LayoutDashboard, MapPin, Recycle } from "lucide-react";
import type { ScreenId, UserRole } from "@/types/loopback";

interface NavbarProps {
  screen: ScreenId;
  role: UserRole;
  openIssuesCount: number;
  reminderActive: boolean;
  onNavigate: (screen: ScreenId) => void;
}

export function Navbar({
  screen,
  role,
  openIssuesCount,
  reminderActive,
  onNavigate,
}: NavbarProps) {
  const isPointsActive =
    screen === "discover" || screen === "station" || screen === "outcome";

  const navItems: {
    id: ScreenId;
    label: string;
    active: boolean;
    icon: React.ReactNode;
    badge?: React.ReactNode;
  }[] = [
    {
      id: "discover",
      label: "Return Points",
      active: isPointsActive,
      icon: <MapPin className="h-4 w-4" />,
    },
    {
      id: "reminders",
      label: "Reminders",
      active: screen === "reminders",
      icon: <Bell className="h-4 w-4" />,
      badge: reminderActive ? (
        <span
          className="h-2 w-2 rounded-full bg-emerald-500"
          title="Reminder active"
        />
      ) : null,
    },
    {
      id: "operator",
      label: "Operator",
      active: screen === "operator",
      icon: <LayoutDashboard className="h-4 w-4" />,
      badge:
        openIssuesCount > 0 ? (
          <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
            {openIssuesCount}
          </span>
        ) : null,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate("discover")}
          className="group flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 rounded-lg"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-700 text-white shadow-sm shadow-teal-700/20 transition group-hover:bg-teal-800">
            <Recycle className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                LoopBack Point
              </span>
              <span className="hidden rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-teal-700 sm:inline-flex">
                DEMO
              </span>
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">
              Reusable packaging return network
            </span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                item.active
                  ? "bg-teal-50 text-teal-800"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge}
            </button>
          ))}
        </nav>

        {/* Role Switch */}
        <div
          className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1"
          role="group"
          aria-label="Switch user role"
        >
          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              role === "user"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            User
          </button>
          <button
            type="button"
            onClick={() => onNavigate("operator")}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              role === "operator"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Operator
          </button>
        </div>
      </div>

      {/* Mobile Nav Row */}
      <nav
        aria-label="Mobile navigation"
        className="flex border-t border-slate-100 bg-white px-2 py-1.5 md:hidden"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              item.active
                ? "bg-teal-50 text-teal-800"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge}
          </button>
        ))}
      </nav>
    </header>
  );
}

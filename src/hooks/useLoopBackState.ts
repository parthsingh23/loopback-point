"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CONTAINER_OPTIONS,
  STORAGE_KEY,
  createInitialState,
} from "@/data/mockData";
import { findAlternateOpenStation, getEffectiveStatus, getStation } from "@/lib/stations";
import type {
  AppState,
  PrepChecks,
  ScreenId,
  StationFilter,
} from "@/types/loopback";

function loadPersistedState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
      returnQuantity:
        typeof parsed.returnQuantity === "number" && parsed.returnQuantity >= 1
          ? parsed.returnQuantity
          : 1,
      returnHistory: Array.isArray(parsed.returnHistory)
        ? parsed.returnHistory
        : [],
      lastReportedIssue: parsed.lastReportedIssue ?? null,
      prepChecks: {
        ...defaults.prepChecks,
        ...(parsed.prepChecks ?? {}),
      },
      reminder: {
        ...defaults.reminder,
        ...(parsed.reminder ?? {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

export function useLoopBackState() {
  const [state, setState] = useState<AppState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setState(loadPersistedState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted browsing contexts
    }
  }, [state, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  const navigate = useCallback(
    (
      screen: ScreenId,
      opts?: { stationId?: string; simulateFull?: boolean; containerId?: string },
    ) => {
      setState((prev) => ({
        ...prev,
        screen,
        role: screen === "operator" ? "operator" : "user",
        selectedStationId: opts?.stationId ?? prev.selectedStationId,
        simulateFull:
          typeof opts?.simulateFull === "boolean"
            ? opts.simulateFull
            : prev.simulateFull,
        selectedContainerId: opts?.containerId ?? prev.selectedContainerId,
      }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [],
  );

  const setFilter = useCallback((filter: StationFilter) => {
    setState((prev) => ({ ...prev, filter }));
  }, []);

  const openStation = useCallback(
    (stationId: string) => {
      setState((prev) => ({
        ...prev,
        screen: "station",
        role: "user",
        selectedStationId: stationId,
        simulateFull: false,
        selectedContainerId: "bowl",
        returnQuantity: 1,
        prepChecks: { empty: false, lid: false, label: false },
      }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [],
  );

  const setSimulateFull = useCallback((simulateFull: boolean) => {
    setState((prev) => ({ ...prev, simulateFull }));
  }, []);

  const selectContainer = useCallback((containerId: string) => {
    setState((prev) => ({ ...prev, selectedContainerId: containerId }));
  }, []);

  const setReturnQuantity = useCallback((qty: number) => {
    setState((prev) => ({
      ...prev,
      returnQuantity: Math.max(1, Math.min(5, Math.floor(qty))),
    }));
  }, []);

  const togglePrepCheck = useCallback((key: keyof PrepChecks, checked: boolean) => {
    setState((prev) => ({
      ...prev,
      prepChecks: {
        ...prev.prepChecks,
        [key]: checked,
      },
    }));
  }, []);

  const checkAllPrep = useCallback(() => {
    setState((prev) => ({
      ...prev,
      prepChecks: {
        empty: true,
        lid: true,
        label: true,
      },
    }));
  }, []);

  const submitDropOff = useCallback(() => {
    setState((prev) => {
      const target = getStation(prev.stations, prev.selectedStationId);
      const eff = prev.simulateFull ? "full" : getEffectiveStatus(target);
      const item =
        CONTAINER_OPTIONS.find((c) => c.id === prev.selectedContainerId) ??
        CONTAINER_OPTIONS[0];
      const allPrepChecked =
        prev.prepChecks.empty && prev.prepChecks.lid && prev.prepChecks.label;

      if (
        eff === "full" ||
        eff === "closed" ||
        !item.accepted ||
        !allPrepChecked
      ) {
        return prev;
      }

      const remaining = target.maxCapacity - target.capacity;
      if (remaining <= 0) return prev;

      const qty = Math.max(1, Math.min(prev.returnQuantity, remaining));
      const nextCapacity = Math.min(target.maxCapacity, target.capacity + qty);
      const nextStatus =
        nextCapacity >= target.maxCapacity ? "full" : target.status;
      const code = `LB-${Math.floor(1000 + Math.random() * 9000)}`;
      const timeLabel = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      showToast(
        `${qty} × ${item.label} logged at ${target.name}`,
      );

      return {
        ...prev,
        screen: "outcome",
        role: "user",
        returnQuantity: 1,
        prepChecks: { empty: false, lid: false, label: false },
        returnsCount: prev.returnsCount + qty,
        returnHistory: [
          {
            code,
            stationId: target.id,
            stationName: target.name,
            itemLabel: item.label,
            quantity: qty,
            createdAt: timeLabel,
          },
          ...prev.returnHistory.slice(0, 9),
        ],
        stations: prev.stations.map((st) =>
          st.id === target.id
            ? { ...st, capacity: nextCapacity, status: nextStatus }
            : st,
        ),
        lastOutcome: {
          type: "success",
          stationId: target.id,
          itemLabel: item.label,
          quantity: qty,
          code,
        },
        lastReportedIssue: null,
      };
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [showToast]);

  const goToRecovery = useCallback(() => {
    setState((prev) => {
      const st = getStation(prev.stations, prev.selectedStationId);
      const eff = prev.simulateFull ? "full" : getEffectiveStatus(st);
      return {
        ...prev,
        screen: "outcome",
        role: "user",
        lastReportedIssue: null,
        lastOutcome: {
          type: eff === "closed" ? "closed" : "full",
          stationId: st.id,
        },
      };
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const routeToAlternate = useCallback(
    (stationId: string) => {
      showToast("Switched to open alternate station");
      navigate("station", {
        stationId,
        simulateFull: false,
        containerId: "bowl",
      });
    },
    [navigate, showToast],
  );

  const reportIssue = useCallback(
    (type: string, note: string) => {
      setState((prev) => {
        const st = getStation(
          prev.stations,
          prev.lastOutcome?.stationId ?? prev.selectedStationId,
        );
        const newIssue = {
          id: `ISS-${Math.floor(102 + Math.random() * 890)}`,
          stationId: st.id,
          stationName: st.name,
          type,
          note: note.trim() || "Reported by user during return attempt.",
          createdAt: "Just now",
          resolved: false,
        };
        return {
          ...prev,
          lastReportedIssue: newIssue,
          issues: [newIssue, ...prev.issues],
        };
      });
      showToast("Report sent — visible in Operator tab");
    },
    [showToast],
  );

  const clearReportedIssue = useCallback(() => {
    setState((prev) => ({ ...prev, lastReportedIssue: null }));
  }, []);

  const openRecoveryReminder = useCallback(() => {
    setState((prev) => {
      const alt = findAlternateOpenStation(
        prev.stations,
        prev.lastOutcome?.stationId ?? prev.selectedStationId,
      );
      return {
        ...prev,
        screen: "reminders",
        role: "user",
        reminder: alt
          ? { ...prev.reminder, stationId: alt.id }
          : prev.reminder,
      };
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const setReminderTrigger = useCallback((trigger: string) => {
    setState((prev) => ({
      ...prev,
      reminder: { ...prev.reminder, trigger },
    }));
  }, []);

  const saveReminder = useCallback(
    (stationId: string, customTime: string, customDay?: string) => {
      setState((prev) => ({
        ...prev,
        reminder: {
          ...prev.reminder,
          enabled: true,
          paused: false,
          stationId,
          customDay: customDay ?? prev.reminder.customDay,
          customTime: customTime || "18:30",
        },
      }));
      showToast("Optional reminder saved");
    },
    [showToast],
  );

  const togglePauseReminder = useCallback(() => {
    setState((prev) => {
      const nextPaused = !prev.reminder.paused;
      showToast(nextPaused ? "Reminder paused" : "Reminder resumed");
      return {
        ...prev,
        reminder: { ...prev.reminder, paused: nextPaused },
      };
    });
  }, [showToast]);

  const deleteReminder = useCallback(() => {
    setState((prev) => ({
      ...prev,
      reminder: { ...prev.reminder, enabled: false, paused: false },
    }));
    showToast("Opted out of reminders");
  }, [showToast]);

  const applyOperatorAction = useCallback(
    (stationId: string, action: "collect" | "full" | "closed" | "open") => {
      setState((prev) => {
        const target = getStation(prev.stations, stationId);
        let message = "";
        const stations = prev.stations.map((st) => {
          if (st.id !== stationId) return st;
          if (action === "collect") {
            message = `${target.name} emptied & set Open`;
            return {
              ...st,
              capacity: 0,
              status: "open" as const,
              nextCollection: "Just emptied · Next tomorrow",
            };
          }
          if (action === "full") {
            message = `${target.name} marked Full`;
            return { ...st, capacity: st.maxCapacity, status: "full" as const };
          }
          if (action === "closed") {
            message = `${target.name} set Closed`;
            return { ...st, status: "closed" as const };
          }
          message = `${target.name} reopened`;
          return {
            ...st,
            status: "open" as const,
            capacity:
              st.capacity >= st.maxCapacity
                ? Math.max(0, st.maxCapacity - 10)
                : st.capacity,
          };
        });
        showToast(message);
        return { ...prev, stations };
      });
    },
    [showToast],
  );

  const resolveIssue = useCallback(
    (issueId: string) => {
      setState((prev) => ({
        ...prev,
        issues: prev.issues.map((iss) =>
          iss.id === issueId ? { ...iss, resolved: true } : iss,
        ),
      }));
      showToast("Issue marked resolved");
    },
    [showToast],
  );

  const triggerDemo = useCallback(
    (preset: "happy" | "full" | "bad-container" | "operator") => {
      if (preset === "happy") {
        setState((prev) => ({
          ...prev,
          screen: "station",
          role: "user",
          selectedStationId: "central-market",
          selectedContainerId: "bowl",
          simulateFull: false,
          prepChecks: { empty: true, lid: true, label: true },
        }));
        showToast("Demo: Open station ready for drop-off");
      } else if (preset === "full") {
        setState((prev) => ({
          ...prev,
          screen: "outcome",
          role: "user",
          lastOutcome: { type: "full", stationId: "metro-plaza" },
        }));
        showToast("Demo: Unexpected full-station recovery");
      } else if (preset === "bad-container") {
        setState((prev) => ({
          ...prev,
          screen: "station",
          role: "user",
          selectedStationId: "central-market",
          selectedContainerId: "single-use",
          simulateFull: false,
        }));
        showToast("Demo: Unaccepted container warning");
      } else {
        navigate("operator");
        showToast("Demo: Site operator dashboard");
        return;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [navigate, showToast],
  );

  const resetDemo = useCallback(() => {
    setState(createInitialState());
    showToast("Demo data reset to defaults");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [showToast]);

  return {
    state,
    hydrated,
    toast,
    dismissToast: () => setToast(null),
    navigate,
    setFilter,
    openStation,
    setSimulateFull,
    selectContainer,
    setReturnQuantity,
    togglePrepCheck,
    checkAllPrep,
    submitDropOff,
    goToRecovery,
    routeToAlternate,
    reportIssue,
    clearReportedIssue,
    openRecoveryReminder,
    setReminderTrigger,
    saveReminder,
    togglePauseReminder,
    deleteReminder,
    applyOperatorAction,
    resolveIssue,
    triggerDemo,
    resetDemo,
  };
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  STORAGE_KEY,
  createInitialState,
} from "@/data/mockData";
import {
  applyDeleteReminder,
  applyDropOff,
  applyOperatorAction as applyOperatorActionTransition,
  applyReportIssue,
  applyResolveIssue,
  applySaveReminder,
  applyTogglePauseReminder,
} from "@/lib/loopbackTransitions";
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
      const result = applyDropOff(prev);
      if (!result.accepted) return prev;
      if (result.toastMessage) showToast(result.toastMessage);
      return result.state;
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
      setState((prev) => applyReportIssue(prev, type, note).state);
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
      setState((prev) =>
        applySaveReminder(prev, stationId, customTime, customDay),
      );
      showToast("Optional reminder saved");
    },
    [showToast],
  );

  const togglePauseReminder = useCallback(() => {
    setState((prev) => {
      const { state: next, nextPaused } = applyTogglePauseReminder(prev);
      showToast(nextPaused ? "Reminder paused" : "Reminder resumed");
      return next;
    });
  }, [showToast]);

  const deleteReminder = useCallback(() => {
    setState((prev) => applyDeleteReminder(prev));
    showToast("Opted out of reminders");
  }, [showToast]);

  const applyOperatorAction = useCallback(
    (stationId: string, action: "collect" | "full" | "closed" | "open") => {
      setState((prev) => {
        const { state: next, toastMessage } = applyOperatorActionTransition(
          prev,
          stationId,
          action,
        );
        showToast(toastMessage);
        return next;
      });
    },
    [showToast],
  );

  const resolveIssue = useCallback(
    (issueId: string) => {
      setState((prev) => applyResolveIssue(prev, issueId));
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

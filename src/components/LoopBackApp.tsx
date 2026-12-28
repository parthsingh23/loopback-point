"use client";

import { CheckCircle2, X } from "lucide-react";
import { DemoToolbar } from "@/components/DemoToolbar";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DiscoverScreen } from "@/components/screens/DiscoverScreen";
import { OperatorScreen } from "@/components/screens/OperatorScreen";
import { OutcomeScreen } from "@/components/screens/OutcomeScreen";
import { RemindersScreen } from "@/components/screens/RemindersScreen";
import { StationScreen } from "@/components/screens/StationScreen";
import { useLoopBackState } from "@/hooks/useLoopBackState";
import { getStation } from "@/lib/stations";

export function LoopBackApp() {
  const {
    state,
    toast,
    dismissToast,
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
  } = useLoopBackState();

  const openIssuesCount = state.issues.filter((i) => !i.resolved).length;
  const reminderActive = state.reminder.enabled && !state.reminder.paused;
  const selectedStation = getStation(state.stations, state.selectedStationId);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <DemoToolbar
        currentScreen={state.screen}
        onTriggerDemo={triggerDemo}
        onReset={resetDemo}
      />

      <Navbar
        screen={state.screen}
        role={state.role}
        openIssuesCount={openIssuesCount}
        reminderActive={reminderActive}
        onNavigate={(screen) => navigate(screen)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {state.screen === "discover" && (
          <DiscoverScreen
            stations={state.stations}
            filter={state.filter}
            returnsCount={state.returnsCount}
            reminder={state.reminder}
            onFilterChange={setFilter}
            onOpenStation={openStation}
            onGoReminders={() => navigate("reminders")}
          />
        )}

        {state.screen === "station" && (
          <StationScreen
            station={selectedStation}
            selectedContainerId={state.selectedContainerId}
            returnQuantity={state.returnQuantity}
            simulateFull={state.simulateFull}
            prepChecks={state.prepChecks}
            onBack={() => navigate("discover")}
            onToggleSimulateFull={setSimulateFull}
            onSelectContainer={selectContainer}
            onQuantityChange={setReturnQuantity}
            onTogglePrep={togglePrepCheck}
            onCheckAllPrep={checkAllPrep}
            onDropOff={submitDropOff}
            onGoRecovery={goToRecovery}
          />
        )}

        {state.screen === "outcome" && state.lastOutcome && (
          <OutcomeScreen
            outcome={state.lastOutcome}
            stations={state.stations}
            returnsCount={state.returnsCount}
            returnHistory={state.returnHistory}
            lastReportedIssue={state.lastReportedIssue}
            onGoDiscover={() => navigate("discover")}
            onGoStation={() => navigate("station")}
            onGoReminders={() => navigate("reminders")}
            onRouteAlternate={routeToAlternate}
            onReportIssue={reportIssue}
            onClearReportedIssue={clearReportedIssue}
            onRecoveryReminder={openRecoveryReminder}
          />
        )}

        {state.screen === "outcome" && !state.lastOutcome && (
          <DiscoverScreen
            stations={state.stations}
            filter={state.filter}
            returnsCount={state.returnsCount}
            reminder={state.reminder}
            onFilterChange={setFilter}
            onOpenStation={openStation}
            onGoReminders={() => navigate("reminders")}
          />
        )}

        {state.screen === "reminders" && (
          <RemindersScreen
            reminder={state.reminder}
            stations={state.stations}
            onTriggerChange={setReminderTrigger}
            onSave={saveReminder}
            onTogglePause={togglePauseReminder}
            onDelete={deleteReminder}
          />
        )}

        {state.screen === "operator" && (
          <OperatorScreen
            stations={state.stations}
            issues={state.issues}
            onAction={applyOperatorAction}
            onResolveIssue={resolveIssue}
          />
        )}
      </main>

      <Footer />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed right-4 bottom-5 left-4 z-50 flex items-center justify-between gap-2.5 rounded-xl border border-teal-600/30 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg sm:left-auto"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="ml-1 shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

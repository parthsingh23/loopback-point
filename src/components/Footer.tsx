export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-slate-800">
            LoopBack Point · Version 2 (Assignment 8 Iteration)
          </p>
          <p className="text-xs text-slate-500">
            No app or account required. All station counts and confirmation
            codes are simulated locally in your browser.
          </p>
        </div>
        <div className="text-xs text-slate-500 sm:text-right">
          <p>Techno India University, West Bengal</p>
          <p>Team: Ankita, Adwitiya, Hrishove, Parth</p>
        </div>
      </div>
    </footer>
  );
}

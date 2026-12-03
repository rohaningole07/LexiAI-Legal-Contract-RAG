"use client";

import {
  Search,
  Bell,
  HelpCircle,
  Command,
  Sparkles,
  X,
} from "lucide-react";

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
}

export default function Header({
  searchQuery,
  setSearchQuery,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 min-h-20 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 flex items-center justify-between gap-6 px-5 sm:px-8 shadow-[0_2px_12px_rgba(15,23,42,0.02)]">

      {/* LEFT SECTION */}
      <div className="animate-slide-in min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h2>

          <span className="hidden sm:inline-flex items-center gap-1 bg-blue-50 text-blue-600 text-[10px] font-semibold px-2 py-1 rounded-full border border-blue-100">
            <Sparkles size={11} />
            Workspace
          </span>
        </div>

        <p className="text-sm text-slate-500 mt-1 hidden sm:block">
          Welcome back! Here's your workspace overview.
        </p>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-3 sm:gap-5">

        {/* SEARCH BAR */}
        <div className="group/search relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 w-40 sm:w-64 focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-300">

          <Search
            size={18}
            className="text-slate-400 group-focus-within/search:text-blue-500 transition-colors shrink-0"
          />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            aria-label="Search documents"
            className="bg-transparent outline-none text-sm ml-2 w-full min-w-0 text-slate-800 placeholder:text-slate-400"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="text-slate-400 hover:text-slate-700 p-1 rounded-md hover:bg-slate-100 transition-colors"
            >
              <X size={15} />
            </button>
          )}

          {!searchQuery && (
            <div className="hidden sm:flex items-center gap-1 text-[10px] text-slate-400 border border-slate-200 rounded px-1.5 py-1 ml-2 shrink-0">
              <Command size={10} />
              K
            </div>
          )}
        </div>

        {/* DIVIDER */}
        <div className="hidden sm:block h-8 w-px bg-slate-200" />

        {/* HELP BUTTON */}
        <button
          type="button"
          aria-label="Help"
          title="Help"
          className="relative p-2.5 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300 hover:-translate-y-0.5"
        >
          <HelpCircle size={20} />
        </button>

        {/* NOTIFICATION BUTTON */}
        <button
          type="button"
          aria-label="Notifications"
          title="Notifications"
          className="relative p-2.5 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300 hover:-translate-y-0.5"
        >
          <Bell size={20} />

          <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-white" />
        </button>

      </div>
    </header>
  );
}
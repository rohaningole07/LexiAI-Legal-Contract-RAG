"use client";

import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export default function StatsCard({
  title,
  value,
  description,
  icon: Icon,
}: StatsCardProps) {
  const colorStyles: Record<
    string,
    { icon: string; glow: string; accent: string }
  > = {
    "Total Documents": {
      icon: "from-blue-500 to-indigo-600",
      glow: "group-hover:shadow-blue-500/10",
      accent: "bg-blue-500",
    },
    "AI Conversations": {
      icon: "from-violet-500 to-purple-600",
      glow: "group-hover:shadow-purple-500/10",
      accent: "bg-purple-500",
    },
    "Documents Processed": {
      icon: "from-emerald-500 to-teal-600",
      glow: "group-hover:shadow-emerald-500/10",
      accent: "bg-emerald-500",
    },
    "Pending Documents": {
      icon: "from-amber-400 to-orange-500",
      glow: "group-hover:shadow-orange-500/10",
      accent: "bg-orange-500",
    },
  };

  const colors = colorStyles[title] || colorStyles["Total Documents"];

  return (
    <div className={`group relative overflow-hidden bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl ${colors.glow} hover:-translate-y-1.5 hover:border-slate-300 transition-all duration-300`}>

      {/* TOP ACCENT */}
      <div
        className={`absolute top-0 left-0 w-full h-[3px] ${colors.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
      />

      {/* BACKGROUND DECORATION */}
      <div className="absolute -right-10 -top-10 w-28 h-28 rounded-full bg-slate-50 group-hover:bg-blue-50/50 transition-colors duration-500" />

      <div className="relative z-10">

        {/* HEADER */}
        <div className="flex items-start justify-between gap-3">

          <div>
            <p className="text-sm font-medium text-slate-500">
              {title}
            </p>

            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                LexiAI Workspace
              </span>
            </div>
          </div>

          {/* ICON */}
          <div
            className={`w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br ${colors.icon} flex items-center justify-center text-white shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}
          >
            <Icon size={22} strokeWidth={2} />
          </div>

        </div>

        {/* VALUE */}
        <div className="mt-6 flex items-end justify-between">

          <h2 className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums transition-all duration-300 group-hover:scale-[1.02] origin-left">
            {value}
          </h2>

          <div className={`w-2 h-2 rounded-full ${colors.accent} opacity-60 group-hover:opacity-100 group-hover:scale-125 transition-all duration-300 mb-2`} />

        </div>

        {/* DESCRIPTION */}
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          {description}
        </p>

      </div>
    </div>
  );
}
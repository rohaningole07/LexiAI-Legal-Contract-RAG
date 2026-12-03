"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  ClipboardList,
  Settings,
  Scale,
  Plus,
  LogOut,
  ShieldAlert,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import { removeToken } from "@/lib/auth";

const menuItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "My Documents", href: "/documents", icon: FileText },
  { name: "AI Legal Chat", href: "/chat", icon: MessageSquare },
  { name: "Contract Summary", href: "/summary", icon: ClipboardList },
  { name: "Risk Analysis", href: "/risk-analysis", icon: ShieldAlert },
  { name: "Compare Contracts", href: "/compare", icon: Scale },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const storedUser = localStorage.getItem("lexiai_user");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUserName(user.full_name || "User");
      } catch {
        setUserName("User");
      }
    }
  }, []);

  const handleLogout = () => {
    removeToken();

    localStorage.removeItem("lexiai_user");
    localStorage.removeItem("lexiai_document_id");
    localStorage.removeItem("lexiai_document_name");

    router.replace("/login");
  };

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside className="relative isolate w-64 min-h-screen shrink-0 bg-[#0b1220] text-white flex flex-col border-r border-white/[0.06] shadow-xl overflow-hidden">

      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-blue-600/10 blur-[100px] pointer-events-none" />

      {/* LOGO */}
      <div className="relative z-10 p-6 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-600/25 hover:scale-105 transition-transform duration-300">
          <Scale size={24} className="text-white" />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Lexi<span className="text-blue-400">AI</span>
          </h1>

          <p className="text-[11px] text-slate-400 tracking-[0.12em] uppercase mt-0.5">
            Legal Intelligence
          </p>
        </div>
      </div>

      {/* NEW DOCUMENT */}
      <div className="relative z-10 px-5 mb-8">
        <Link
          href="/documents"
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-blue-900/30 hover:shadow-blue-600/30 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300"
        >
          <Plus size={18} />
          New Document
          <Sparkles size={14} className="ml-auto opacity-70" />
        </Link>
      </div>

      {/* NAVIGATION */}
      <nav className="relative z-10 px-4 flex-1">

        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.18em] mb-4 px-3">
          Workspace
        </p>

        <div className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group/item relative isolate flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 ${
                  active
                    ? "bg-blue-600/15 text-blue-400"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                {/* ACTIVE BLUE INDICATOR */}
                {active && (
                  <span
                    className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full z-20 shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                  />
                )}

                {/* ICON */}
                <div
                  className={`relative z-10 w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-300 ${
                    active
                      ? "bg-blue-500/15"
                      : "group-hover/item:bg-white/[0.06]"
                  }`}
                >
                  <Icon
                    size={18}
                    className={`transition-transform duration-300 ${
                      active
                        ? "text-blue-400"
                        : "group-hover/item:scale-110"
                    }`}
                  />
                </div>

                {/* LABEL */}
                <span className="relative z-10 text-[13px] font-medium flex-1">
                  {item.name}
                </span>

                {/* ACTIVE ARROW */}
                {active && (
                  <ChevronRight
                    size={15}
                    className="relative z-10 text-blue-400"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* BOTTOM SECTION */}
      <div className="relative z-10 p-4 border-t border-white/[0.07]">

        {/* SETTINGS */}
        <Link
          href="/settings"
          aria-current={isActive("/settings") ? "page" : undefined}
          className={`relative isolate flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 ${
            isActive("/settings")
              ? "bg-blue-600/15 text-blue-400"
              : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
          }`}
        >
          {isActive("/settings") && (
            <span className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full z-20 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
          )}

          <div className="relative z-10 w-8 h-8 flex items-center justify-center rounded-lg">
            <Settings size={18} />
          </div>

          <span className="relative z-10 text-[13px] font-medium">
            Settings
          </span>
        </Link>

        {/* USER PROFILE */}
        <div className="flex items-center gap-3 mt-5 p-3 rounded-xl bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.07] transition-all duration-300">

          <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-blue-900/30">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-white truncate">
              {userName}
            </p>

            <p className="text-[11px] text-slate-400 mt-0.5">
              Free Plan
            </p>
          </div>

          <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
        </div>

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 text-slate-400 hover:text-red-400 hover:bg-red-500/[0.08] px-3 py-3 mt-2 w-full rounded-xl transition-all duration-300 group/logout"
        >
          <LogOut
            size={18}
            className="group-hover/logout:-translate-x-1 transition-transform duration-300"
          />

          <span className="text-[13px] font-medium">
            Logout
          </span>
        </button>

        {/* FOOTER */}
        <p className="text-center text-[10px] text-slate-600 mt-3">
          LexiAI © 2026 · All rights reserved
        </p>
      </div>
    </aside>
  );
}
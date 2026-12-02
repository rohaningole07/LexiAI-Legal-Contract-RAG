"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  ClipboardList,
  Settings,
  Scale,
  Plus,
  ChevronLeft,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "My Documents",
    href: "/documents",
    icon: FileText,
  },
  {
    name: "AI Legal Chat",
    href: "/chat",
    icon: MessageSquare,
  },
  {
    name: "Contract Summary",
    href: "/summary",
    icon: ClipboardList,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen bg-[#111827] text-white flex flex-col border-r border-gray-800">

      {/* Logo */}
      <div className="p-6 flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-xl">
          <Scale size={25} />
        </div>

        <div>
          <h1 className="text-xl font-bold">LexiAI</h1>
          <p className="text-xs text-gray-400">
            Legal Intelligence
          </p>
        </div>
      </div>

      {/* New Document */}
      <div className="px-5 mb-8">
        <button className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 py-3 rounded-lg transition">
          <Plus size={18} />
          New Document
        </button>
      </div>

      {/* Navigation */}
      <nav className="px-4 flex-1">

        <p className="text-xs text-gray-500 uppercase mb-4 px-3">
          Workspace
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-3 mb-2 rounded-lg transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Icon size={19} />
              <span className="text-sm font-medium">
                {item.name}
              </span>
            </Link>
          );
        })}

      </nav>

      {/* Settings */}
      <div className="p-4 border-t border-gray-800">

        <button className="flex items-center gap-3 text-gray-400 hover:text-white p-3 w-full">
          <Settings size={19} />
          <span className="text-sm">Settings</span>
        </button>

        <div className="flex items-center gap-3 mt-4 p-2">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-bold">
            R
          </div>

          <div>
            <p className="text-sm font-medium">User</p>
            <p className="text-xs text-gray-400">
              Free Plan
            </p>
          </div>

          <ChevronLeft size={17} className="ml-auto" />
        </div>

      </div>

    </aside>
  );
}
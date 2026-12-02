import {
  Search,
  Bell,
  HelpCircle,
} from "lucide-react";

export default function Header() {
  return (
    <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8">

      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Dashboard
        </h2>

        <p className="text-sm text-gray-500">
          Welcome back! Here's your workspace overview.
        </p>
      </div>

      <div className="flex items-center gap-5">

        <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
          <Search size={18} className="text-gray-500" />

          <input
            type="text"
            placeholder="Search documents..."
            className="bg-transparent outline-none text-sm ml-2 w-40 text-gray-800"
          />
        </div>

        <HelpCircle className="text-gray-500 cursor-pointer" />

        <Bell className="text-gray-500 cursor-pointer" />

      </div>

    </header>
  );
}
"use client";

import {
  LayoutDashboard,
  Users,
  UserPlus,
  MessageSquare,
  Link2,
  Moon,
  Sun,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { clsx } from "clsx";
import { useState } from "react";
import type { User } from "@/types/user";

interface SidebarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  user: User | null;
  onLogout: () => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: false },
  { icon: UserPlus, label: "Generate Leads", active: false },
  { icon: Users, label: "Manage Leads", active: false },
  { icon: MessageSquare, label: "Engage Leads", active: false },
];

const controlItems = [
  { icon: Users, label: "Team Members", active: false },
  { icon: Link2, label: "Lead Sources", active: true },
];

export function Sidebar({ darkMode, onToggleDarkMode, user, onLogout }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Grow<span className="text-[#E8845C]">Easy</span>
        </h1>
      </div>

      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white font-semibold text-sm">
            {user ? getInitials(user.name) : "?"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 dark:text-white text-sm truncate">
              {user?.name ?? "Guest"}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {user?.role ?? "User"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">
            Main
          </p>
          {navItems.map((item) => (
            <NavItem key={item.label} {...item} />
          ))}
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">
            Control Center
          </p>
          {controlItems.map((item) => (
            <NavItem key={item.label} {...item} />
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-1">
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={clsx(
          "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden absolute top-4 right-4 p-1"
          aria-label="Close menu"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
        {sidebarContent}
      </aside>
    </>
  );
}

function NavItem({
  icon: Icon,
  label,
  active,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
}) {
  return (
    <div
      className={clsx(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-default",
        active
          ? "bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400"
          : "text-gray-600 dark:text-gray-400"
      )}
    >
      <Icon className="w-4 h-4" />
      {label}
    </div>
  );
}

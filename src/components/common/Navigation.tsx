import React from "react";
import {
  LayoutDashboard,
  PlusCircle,
  FileSpreadsheet,
  ShieldCheck,
  FileCheck,
  Settings,
  ShieldAlert,
} from "lucide-react";

export type NavTab =
  | "dashboard"
  | "new-test"
  | "test-log"
  | "verification"
  | "reports"
  | "admin"
  | "settings";

interface NavigationProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  isAdmin?: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  isAdmin = false,
}) => {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "new-test", label: "New Test", icon: PlusCircle, highlight: true },
    { id: "test-log", label: "Test Log", icon: FileSpreadsheet },
    { id: "verification", label: "Verification", icon: ShieldCheck },
    { id: "reports", label: "Reports", icon: FileCheck },
    { id: "admin", label: "Admin Panel", icon: ShieldAlert, adminBadge: true },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <>
      {/* Desktop Navigation Bar */}
      <nav className="hidden md:block bg-slate-900/60 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id as NavTab)}
                  className={`flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-medium border-b-2 transition-all ${
                    isActive
                      ? "border-blue-500 text-blue-400 bg-blue-950/20"
                      : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                  } ${
                    item.highlight && !isActive ? "text-blue-300 font-semibold" : ""
                  } ${
                    item.adminBadge
                      ? isActive
                        ? "text-indigo-400 border-indigo-500 font-bold"
                        : "text-indigo-300/80 hover:text-indigo-200"
                      : ""
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-blue-400" : ""}`} />
                  {item.label}
                  {item.adminBadge && (
                    <span className="text-[9px] uppercase font-mono px-1 py-0.2 rounded bg-indigo-950 border border-indigo-700 text-indigo-300">
                      HQ
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-1 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id as NavTab)}
              className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-lg transition-colors ${
                isActive ? "text-blue-400 font-medium" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <div
                className={`p-1 rounded-full ${
                  item.highlight
                    ? isActive
                      ? "bg-blue-600 text-white"
                      : "bg-blue-950 text-blue-400 border border-blue-800"
                    : item.adminBadge && isActive
                    ? "bg-indigo-600 text-white"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-[9px] sm:text-[10px] mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};

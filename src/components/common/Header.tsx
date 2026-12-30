import React from "react";
import { Shield, Sparkles, User, Lock, Database } from "lucide-react";
import type { UserAccount } from "../../types/auth";
import { OfficerBadge } from "../auth/OfficerBadge";

interface HeaderProps {
  currentUser: UserAccount;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onOpenSettings: () => void;
  onOpenAuthModal: () => void;
  onOpenAdminPortal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  isDemoMode,
  onToggleDemoMode,
  onOpenSettings,
  onOpenAuthModal,
  onOpenAdminPortal,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
      {/* Top Ministry Bar */}
      <div className="bg-slate-950 px-4 py-1.5 border-b border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
          <span className="font-semibold text-slate-300 tracking-wide uppercase">
            Narcotics Control Bureau
          </span>
          <span className="text-slate-600">|</span>
          <span className="hidden sm:inline text-slate-400">
            Ministry of Home Affairs, Govt. of India
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-mono">
            <Database className="w-3 h-3 text-emerald-400" />
            Central DB Sync: Online
          </span>
          <button
            onClick={onToggleDemoMode}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider transition-all flex items-center gap-1 ${
              isDemoMode
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30"
                : "bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700"
            }`}
          >
            <Sparkles className="w-2.5 h-2.5" />
            {isDemoMode ? "DEMO PRESETS" : "LIVE CAPTURE"}
          </button>
        </div>
      </div>

      {/* Main App Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-950 border border-blue-500/40 flex items-center justify-center shadow-md shadow-blue-950">
            <Shield className="w-5 h-5 text-blue-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                FieldTest Companion
              </h1>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-blue-950 border border-blue-800 text-blue-300">
                v2.0-DB
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Standardized Presumptive Testing & Central Evidence Sync
            </p>
          </div>
        </div>

        {/* Authenticated Officer Badge & Switcher */}
        <OfficerBadge
          user={currentUser}
          onOpenAuthModal={onOpenAuthModal}
          onOpenAdminPortal={onOpenAdminPortal}
        />
      </div>
    </header>
  );
};

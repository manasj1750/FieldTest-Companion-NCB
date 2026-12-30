import React from "react";
import { User, Shield, LogOut, KeyRound, Building } from "lucide-react";
import type { UserAccount } from "../../types/auth";

interface OfficerBadgeProps {
  user: UserAccount;
  onOpenAuthModal: () => void;
  onOpenAdminPortal?: () => void;
}

export const OfficerBadge: React.FC<OfficerBadgeProps> = ({
  user,
  onOpenAuthModal,
  onOpenAdminPortal,
}) => {
  const isAdmin = user.role === "admin";

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onOpenAuthModal}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 hover:bg-slate-800 transition-all text-left shadow-sm group"
        title="Click to Switch Account or Register New Officer"
      >
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
            isAdmin
              ? "bg-purple-950 text-purple-300 border border-purple-600"
              : "bg-blue-950 text-blue-300 border border-blue-600"
          }`}
        >
          {isAdmin ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
        </div>
        <div className="hidden sm:block">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-100 group-hover:text-blue-300 transition-colors leading-none">
              {user.name}
            </span>
            <span
              className={`text-[9px] uppercase font-mono px-1 rounded ${
                isAdmin
                  ? "bg-purple-900/80 text-purple-300"
                  : "bg-blue-900/80 text-blue-300"
              }`}
            >
              {isAdmin ? "HQ ADMIN" : user.rank || "OFFICER"}
            </span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5 leading-none">
            {user.email}
          </div>
        </div>
      </button>

      {isAdmin && onOpenAdminPortal && (
        <button
          onClick={onOpenAdminPortal}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-colors"
        >
          <Shield className="w-3.5 h-3.5" />
          HQ Admin Portal
        </button>
      )}
    </div>
  );
};

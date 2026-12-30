import React from "react";
import type { ClassificationResult, CalibrationQuality, IntegrityStatus } from "../../types/testRecord";
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldCheck, XCircle } from "lucide-react";

interface StatusBadgeProps {
  type: "result" | "calibration" | "integrity";
  value: ClassificationResult | CalibrationQuality | IntegrityStatus;
  size?: "sm" | "md" | "lg";
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, value, size = "md" }) => {
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-xs md:text-sm",
    lg: "px-3.5 py-1.5 text-sm md:text-base font-semibold",
  }[size];

  if (type === "result") {
    if (value === "POSITIVE") {
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full font-semibold bg-red-950/80 border border-red-500/60 text-red-300 shadow-sm shadow-red-950/50 ${sizeClasses}`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
          PRESUMPTIVE POSITIVE
        </span>
      );
    }
    if (value === "NEGATIVE") {
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full font-semibold bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 shadow-sm shadow-emerald-950/50 ${sizeClasses}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          NEGATIVE
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold bg-amber-950/80 border border-amber-500/60 text-amber-300 shadow-sm shadow-amber-950/50 ${sizeClasses}`}
      >
        <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
        INCONCLUSIVE
      </span>
    );
  }

  if (type === "calibration") {
    if (value === "GOOD") {
      return (
        <span className={`inline-flex items-center gap-1 rounded-md bg-emerald-900/40 border border-emerald-600/40 text-emerald-300 ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Calibration: Good
        </span>
      );
    }
    if (value === "ACCEPTABLE") {
      return (
        <span className={`inline-flex items-center gap-1 rounded-md bg-amber-900/40 border border-amber-600/40 text-amber-300 ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          Calibration: Acceptable
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1 rounded-md bg-rose-900/40 border border-rose-600/40 text-rose-300 ${sizeClasses}`}>
        <span className="w-2 h-2 rounded-full bg-rose-400"></span>
        Calibration: Poor
      </span>
    );
  }

  // Integrity Status
  if (value === "VERIFIED") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/50 text-cyan-300 font-medium ${sizeClasses}`}>
        <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
        Seal Verified
      </span>
    );
  }
  if (value === "FAILED") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-rose-950/80 border border-rose-500/60 text-rose-300 font-medium ${sizeClasses}`}>
        <XCircle className="w-3.5 h-3.5 text-rose-400" />
        Tamper Detected
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 ${sizeClasses}`}>
      <HelpCircle className="w-3.5 h-3.5" />
      Unverified
    </span>
  );
};

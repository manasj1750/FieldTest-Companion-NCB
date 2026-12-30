import React from "react";
import { AlertCircle } from "lucide-react";

interface DisclaimerBannerProps {
  compact?: boolean;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/40 border border-amber-800/50 text-amber-300 text-xs">
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-amber-400" />
        <span>Presumptive field-test result only. Laboratory confirmatory testing is required.</span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-950/30 border border-amber-700/40 text-amber-200 text-xs md:text-sm">
      <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
      <div>
        <span className="font-semibold text-amber-300">Mandatory Forensic Notice: </span>
        <span>
          This application provides a presumptive field-test screening indication and supporting digital record.
          It does <strong>NOT</strong> replace statutory forensic laboratory confirmatory testing (GC-MS / HPLC).
        </span>
      </div>
    </div>
  );
};

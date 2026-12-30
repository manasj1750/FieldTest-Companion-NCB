import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Info,
  Layers,
  MapPin,
  Clock,
  User,
} from "lucide-react";
import type {
  ClassificationOutput,
  CalibrationMetrics,
  KitProfile,
} from "../../types/testRecord";
import type { Step1FormData } from "./Step1TestInfo";
import { StatusBadge } from "../common/StatusBadge";
import { DisclaimerBanner } from "../common/DisclaimerBanner";

interface Step4Props {
  testInfo: Step1FormData;
  calibration: CalibrationMetrics;
  classification: ClassificationOutput;
  onContinue: () => void;
  onBack: () => void;
}

export const Step4Result: React.FC<Step4Props> = ({
  testInfo,
  calibration,
  classification,
  onContinue,
  onBack,
}) => {
  const isPositive = classification.result === "POSITIVE";
  const isNegative = classification.result === "NEGATIVE";
  const isInconclusive = classification.result === "INCONCLUSIVE";

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Primary Presumptive Result Hero Card */}
      <div
        className={`rounded-2xl border p-6 sm:p-8 shadow-2xl transition-all ${
          isPositive
            ? "bg-gradient-to-b from-red-950/60 via-slate-900 to-slate-900 border-red-500/50 shadow-red-950/40"
            : isNegative
            ? "bg-gradient-to-b from-emerald-950/60 via-slate-900 to-slate-900 border-emerald-500/50 shadow-emerald-950/40"
            : "bg-gradient-to-b from-amber-950/60 via-slate-900 to-slate-900 border-amber-500/50 shadow-amber-950/40"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase font-mono tracking-widest text-slate-400 font-bold">
            PRESUMPTIVE FIELD RESULT
          </span>
          <StatusBadge type="result" value={classification.result} size="lg" />
        </div>

        {/* Large Result Indicator */}
        <div className="mt-5 space-y-2">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1
              className={`text-3xl sm:text-4xl font-black tracking-tight ${
                isPositive
                  ? "text-red-400"
                  : isNegative
                  ? "text-emerald-400"
                  : "text-amber-400"
              }`}
            >
              {isPositive
                ? "PRESUMPTIVE POSITIVE"
                : isNegative
                ? "NEGATIVE / UNREACTED"
                : "INCONCLUSIVE RESULT"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <div className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-slate-200">
              <span className="text-slate-400">Prototype Confidence: </span>
              <span className="font-bold text-white font-mono">{classification.confidence}%</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-slate-200">
              <span className="text-slate-400">Calibration: </span>
              <span className="font-semibold text-emerald-400 font-mono">
                {calibration.quality}
              </span>
            </div>
          </div>
        </div>

        {/* Specific Operational Protocol Recommendation */}
        <div className="mt-5 pt-5 border-t border-slate-800/80">
          {isInconclusive ? (
            <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-500/50 text-amber-200 text-xs sm:text-sm space-y-1">
              <div className="font-bold text-amber-300 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-400" />
                Required Field Protocol:
              </div>
              <p>
                <strong>Retake the test image</strong> under improved illumination, or proceed
                according to standard operating procedure by securing specimen and dispatching to
                a State/Central Forensic Science Laboratory (CFSL).
              </p>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs sm:text-sm text-slate-300">
              <span className="font-bold text-white">Diagnostic Summary: </span>
              {classification.analysisSummary}
            </div>
          )}
        </div>

        <p className="text-[11px] text-slate-400 mt-3 italic">
          * Prototype confidence is a calibrated heuristic metric. Does not imply medical or scientific validation.
        </p>
      </div>

      {/* Mandatory Statutory Disclaimer */}
      <DisclaimerBanner />

      {/* Forensic Specimen & Analysis Parameters Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Field Test Parameters & Spectral Coordinates
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-850 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Test Assay Profile:</span>
              <span className="font-semibold text-slate-200">{testInfo.kitProfile.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Kit Batch Number:</span>
              <span className="font-mono text-slate-200">{testInfo.kitBatchNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Sample Reference ID:</span>
              <span className="font-mono text-slate-200">{testInfo.sampleReference || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Operating Officer:</span>
              <span className="font-medium text-slate-200">
                {testInfo.operatorName} ({testInfo.operatorId})
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-850 space-y-1.5 font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Reagent Hue Bound:</span>
              <span className="text-blue-400">{classification.reagentHueRange}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Observed Reaction Hue:</span>
              <span className="text-white font-bold">{classification.observedHue}°</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Observed Saturation:</span>
              <span className="text-white">{(classification.observedSaturation * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Normalized RGB:</span>
              <span className="text-white">
                [{calibration.normalizedRgb.join(", ")}]
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-semibold border border-slate-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Calibration
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/30 transition-colors cursor-pointer"
        >
          Proceed to Digital Seal & Sign
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

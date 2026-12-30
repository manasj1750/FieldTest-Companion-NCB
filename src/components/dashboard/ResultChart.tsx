import React from "react";
import { PieChart, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import type { TestRecord } from "../../types/testRecord";

interface ResultChartProps {
  records: TestRecord[];
}

export const ResultChart: React.FC<ResultChartProps> = ({ records }) => {
  const total = records.length;
  const positive = records.filter((r) => r.classification.result === "POSITIVE").length;
  const negative = records.filter((r) => r.classification.result === "NEGATIVE").length;
  const inconclusive = records.filter((r) => r.classification.result === "INCONCLUSIVE").length;

  const posPct = total ? Math.round((positive / total) * 100) : 0;
  const negPct = total ? Math.round((negative / total) * 100) : 0;
  const incPct = total ? Math.max(0, 100 - posPct - negPct) : 0;

  // Donut SVG calculations
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashPositive = (posPct / 100) * circumference;
  const strokeDashNegative = (negPct / 100) * circumference;
  const strokeDashInconclusive = (incPct / 100) * circumference;

  const offsetPos = 0;
  const offsetNeg = -strokeDashPositive;
  const offsetInc = -(strokeDashPositive + strokeDashNegative);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-blue-400" />
            Result Distribution
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Presumptive test outcome breakdown
          </p>
        </div>
        <span className="text-xs font-mono text-slate-400">{total} Total</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center mt-4">
        {/* SVG Donut */}
        <div className="relative flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90 transform" viewBox="0 0 100 100">
            {/* Background track */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="#1e293b"
              strokeWidth="14"
            />
            {/* Positive Segment (Crimson) */}
            {posPct > 0 && (
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#dc2626"
                strokeWidth="14"
                strokeDasharray={`${strokeDashPositive} ${circumference}`}
                strokeDashoffset={offsetPos}
                className="transition-all duration-700"
              />
            )}
            {/* Negative Segment (Emerald) */}
            {negPct > 0 && (
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#059669"
                strokeWidth="14"
                strokeDasharray={`${strokeDashNegative} ${circumference}`}
                strokeDashoffset={offsetNeg}
                className="transition-all duration-700"
              />
            )}
            {/* Inconclusive Segment (Amber) */}
            {incPct > 0 && (
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#d97706"
                strokeWidth="14"
                strokeDasharray={`${strokeDashInconclusive} ${circumference}`}
                strokeDashoffset={offsetInc}
                className="transition-all duration-700"
              />
            )}
          </svg>
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-xl font-bold text-white">{posPct}%</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">Positive</span>
          </div>
        </div>

        {/* Legend / Metrics */}
        <div className="space-y-3">
          {/* Positive */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                Presumptive Positive
              </span>
              <span className="font-mono text-red-400 font-bold">{positive} ({posPct}%)</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-red-600 rounded-full" style={{ width: `${posPct}%` }}></div>
            </div>
          </div>

          {/* Negative */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Negative
              </span>
              <span className="font-mono text-emerald-400 font-bold">{negative} ({negPct}%)</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${negPct}%` }}></div>
            </div>
          </div>

          {/* Inconclusive */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                Inconclusive / Retest
              </span>
              <span className="font-mono text-amber-400 font-bold">{inconclusive} ({incPct}%)</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${incPct}%` }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

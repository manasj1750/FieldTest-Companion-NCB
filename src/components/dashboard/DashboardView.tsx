import React from "react";
import { PlusCircle, Camera, ShieldCheck, MapPin, ArrowRight } from "lucide-react";
import type { TestRecord } from "../../types/testRecord";
import { MetricCards } from "./MetricCards";
import { SystemIntegrity } from "./SystemIntegrity";
import { ResultChart } from "./ResultChart";
import { RecentTestsTable } from "./RecentTestsTable";
import { DisclaimerBanner } from "../common/DisclaimerBanner";

interface DashboardViewProps {
  records: TestRecord[];
  onStartNewTest: () => void;
  onSelectRecord: (record: TestRecord) => void;
  onVerifyRecord: (record: TestRecord) => void;
  onViewAllLogs: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  records,
  onStartNewTest,
  onSelectRecord,
  onVerifyRecord,
  onViewAllLogs,
}) => {
  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Hero Banner Section (Prompt Section 29) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/40 p-6 sm:p-8 shadow-xl shadow-slate-950/40">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/60 border border-blue-700/50 text-blue-300 text-xs font-semibold">
            <span>Problem Statement ID 26231</span>
            <span>•</span>
            <span>Narcotics Control Bureau</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            FieldTest Companion
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
            A digital companion for standardized, traceable presumptive field testing.
            Ensuring objective color calibration, tamper-evident digital seals, and GPS-anchored evidence logs.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onStartNewTest}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-5 h-5" />
              Start New Test
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
            <button
              onClick={onViewAllLogs}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-200 font-semibold text-sm border border-slate-700 transition-colors"
            >
              Browse Test Log ({records.length})
            </button>
          </div>
        </div>

        {/* 3 Core Value Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <div className="p-2 rounded-lg bg-blue-900/40 text-blue-400">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-100">Image-Based Classification</h4>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                Standardized capture with reference colour calibration card.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <div className="p-2 rounded-lg bg-cyan-900/40 text-cyan-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-100">Tamper-Evident Records</h4>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                In-browser Web Crypto SHA-256 and ECDSA P-256 digital signatures.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
            <div className="p-2 rounded-lg bg-purple-900/40 text-purple-400">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-100">Traceable Field Testing</h4>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                Timestamp, operator identity and GPS-linked records.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory Statutory Disclaimer */}
      <DisclaimerBanner />

      {/* Metric Statistics */}
      <MetricCards records={records} />

      {/* Result Distribution Chart & System Diagnostic Integrity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ResultChart records={records} />
        <SystemIntegrity />
      </div>

      {/* Recent Tests Table */}
      <RecentTestsTable
        records={records}
        onSelectRecord={onSelectRecord}
        onVerifyRecord={onVerifyRecord}
        onViewAll={onViewAllLogs}
      />
    </div>
  );
};

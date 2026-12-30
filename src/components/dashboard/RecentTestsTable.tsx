import React from "react";
import { ArrowRight, Eye, ShieldCheck, MapPin } from "lucide-react";
import type { TestRecord } from "../../types/testRecord";
import { StatusBadge } from "../common/StatusBadge";

interface RecentTestsTableProps {
  records: TestRecord[];
  onSelectRecord: (record: TestRecord) => void;
  onVerifyRecord: (record: TestRecord) => void;
  onViewAll: () => void;
}

export const RecentTestsTable: React.FC<RecentTestsTableProps> = ({
  records,
  onSelectRecord,
  onVerifyRecord,
  onViewAll,
}) => {
  const recent = records.slice(0, 5);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <span>Recent Field Test Records</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-normal">
              Latest 5 entries
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tamper-evident logs registered on local device
          </p>
        </div>
        <button
          onClick={onViewAll}
          className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
        >
          View Full Log
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/80 text-slate-400 font-medium border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Test ID</th>
              <th className="py-3 px-4">Date & Time</th>
              <th className="py-3 px-4">Operator</th>
              <th className="py-3 px-4">Test Kit</th>
              <th className="py-3 px-4">Result</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">Integrity</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {recent.map((rec) => (
              <tr
                key={rec.id}
                onClick={() => onSelectRecord(rec)}
                className="hover:bg-slate-850/50 cursor-pointer transition-colors"
              >
                <td className="py-3 px-4 font-mono font-semibold text-blue-400">
                  {rec.id}
                </td>
                <td className="py-3 px-4 text-slate-300">
                  {new Date(rec.timestamp).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td className="py-3 px-4 text-slate-300 font-medium">
                  {rec.operatorName}
                  <span className="block text-[10px] font-mono text-slate-500">
                    {rec.operatorId}
                  </span>
                </td>
                <td className="py-3 px-4 text-slate-300 max-w-[160px] truncate">
                  {rec.testType}
                </td>
                <td className="py-3 px-4">
                  <StatusBadge type="result" value={rec.classification.result} size="sm" />
                </td>
                <td className="py-3 px-4 text-slate-400 max-w-[150px] truncate">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-500 flex-shrink-0" />
                    {rec.location.address || `${rec.location.latitude.toFixed(2)}, ${rec.location.longitude.toFixed(2)}`}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <StatusBadge type="integrity" value={rec.integrityStatus} size="sm" />
                </td>
                <td className="py-3 px-4 text-right space-x-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onSelectRecord(rec)}
                    className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
                    title="View Details"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onVerifyRecord(rec)}
                    className="p-1.5 rounded hover:bg-slate-800 text-cyan-400 hover:text-cyan-300"
                    title="Verify Signature"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-slate-800/80">
        {recent.map((rec) => (
          <div
            key={rec.id}
            onClick={() => onSelectRecord(rec)}
            className="p-4 hover:bg-slate-850/60 active:bg-slate-800 cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-blue-400">
                {rec.id}
              </span>
              <StatusBadge type="result" value={rec.classification.result} size="sm" />
            </div>

            <p className="text-xs text-slate-200 font-medium line-clamp-1">
              {rec.testType}
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{rec.operatorName} ({rec.operatorId})</span>
              <span>
                {new Date(rec.timestamp).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <StatusBadge type="integrity" value={rec.integrityStatus} size="sm" />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onVerifyRecord(rec);
                }}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
              >
                <ShieldCheck className="w-3 h-3" />
                Verify Seal
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

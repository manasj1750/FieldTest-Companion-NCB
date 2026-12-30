import React, { useMemo, useState } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  Eye,
  ShieldCheck,
  Calendar,
  User,
  PlusCircle,
  FileSpreadsheet,
  Trash2,
} from "lucide-react";
import type { TestRecord, ClassificationResult } from "../../types/testRecord";
import { StatusBadge } from "../common/StatusBadge";
import { RecordDetailModal } from "./RecordDetailModal";
import { DisclaimerBanner } from "../common/DisclaimerBanner";
import { downloadRecordJson } from "../../services/export/reportGenerator";

interface TestLogViewProps {
  records: TestRecord[];
  onStartNewTest: () => void;
  onVerifyRecord: (record: TestRecord) => void;
  onPrintReport: (record: TestRecord) => void;
  onResetDemoData: () => void;
}

export const TestLogView: React.FC<TestLogViewProps> = ({
  records,
  onStartNewTest,
  onVerifyRecord,
  onPrintReport,
  onResetDemoData,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [resultFilter, setResultFilter] = useState<string>("ALL");
  const [operatorFilter, setOperatorFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "confidence">("newest");
  const [selectedRecord, setSelectedRecord] = useState<TestRecord | null>(null);

  // Extract unique operators
  const uniqueOperators = useMemo(() => {
    const ops = new Set<string>();
    records.forEach((r) => ops.add(r.operatorId));
    return Array.from(ops);
  }, [records]);

  // Filter and sort records
  const filteredRecords = useMemo(() => {
    return records
      .filter((rec) => {
        // Search filter
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          !q ||
          rec.id.toLowerCase().includes(q) ||
          rec.operatorName.toLowerCase().includes(q) ||
          rec.operatorId.toLowerCase().includes(q) ||
          rec.testType.toLowerCase().includes(q) ||
          (rec.sampleReference && rec.sampleReference.toLowerCase().includes(q)) ||
          (rec.notes && rec.notes.toLowerCase().includes(q));

        // Result filter
        const matchesResult =
          resultFilter === "ALL" || rec.classification.result === resultFilter;

        // Operator filter
        const matchesOperator =
          operatorFilter === "ALL" || rec.operatorId === operatorFilter;

        return matchesSearch && matchesResult && matchesOperator;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        }
        if (sortBy === "oldest") {
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        }
        if (sortBy === "confidence") {
          return b.classification.confidence - a.classification.confidence;
        }
        return 0;
      });
  }, [records, searchQuery, resultFilter, operatorFilter, sortBy]);

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-blue-400" />
            Field Test Evidence Log
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Searchable, cryptographically signed field drug-testing records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onResetDemoData}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
            title="Reload initial demo dataset"
          >
            Reset Demo Data
          </button>
          <button
            onClick={onStartNewTest}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/30 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            New Test
          </button>
        </div>
      </div>

      <DisclaimerBanner compact />

      {/* Filter and Search Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-6 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Test ID, Operator, Specimen ID, Assay Type..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 placeholder:text-slate-500"
            />
          </div>

          {/* Result Filter */}
          <div className="sm:col-span-2">
            <select
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Results</option>
              <option value="POSITIVE">Positive</option>
              <option value="NEGATIVE">Negative</option>
              <option value="INCONCLUSIVE">Inconclusive</option>
            </select>
          </div>

          {/* Operator Filter */}
          <div className="sm:col-span-2">
            <select
              value={operatorFilter}
              onChange={(e) => setOperatorFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Officers</option>
              {uniqueOperators.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="sm:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="confidence">Confidence High</option>
            </select>
          </div>
        </div>

        {/* Status Count Ribbon */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-850">
          <span>
            Showing <strong className="text-white font-mono">{filteredRecords.length}</strong> of{" "}
            <span className="font-mono">{records.length}</span> logged field tests
          </span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-blue-400 hover:underline text-[11px]"
            >
              Clear search filter
            </button>
          )}
        </div>
      </div>

      {/* Main Records Table (Desktop) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Test ID</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Operator</th>
                <th className="py-3.5 px-4">Assay Kit</th>
                <th className="py-3.5 px-4">Classification</th>
                <th className="py-3.5 px-4">Confidence</th>
                <th className="py-3.5 px-4">Integrity Seal</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No field test records match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    onClick={() => setSelectedRecord(rec)}
                    className="hover:bg-slate-850/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-blue-400">
                      {rec.id}
                      {rec.isDemoRecord && (
                        <span className="block text-[9px] font-sans font-normal text-amber-500">
                          Demo Data
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {new Date(rec.timestamp).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      <div className="font-medium">{rec.operatorName}</div>
                      <div className="text-[10px] font-mono text-slate-500">{rec.operatorId}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-300 max-w-[170px] truncate">
                      {rec.testType}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge type="result" value={rec.classification.result} size="sm" />
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300 font-semibold">
                      {rec.classification.confidence}%
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge type="integrity" value={rec.integrityStatus} size="sm" />
                    </td>
                    <td
                      className="py-3 px-4 text-right space-x-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => setSelectedRecord(rec)}
                        className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                        title="View Record Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onVerifyRecord(rec)}
                        className="p-1.5 rounded hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 transition-colors"
                        title="Verify Record Integrity"
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => downloadRecordJson(rec)}
                        className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-300 transition-colors"
                        title="Download JSON Record"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden divide-y divide-slate-800">
          {filteredRecords.map((rec) => (
            <div
              key={rec.id}
              onClick={() => setSelectedRecord(rec)}
              className="p-4 active:bg-slate-800 cursor-pointer space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-400">
                    {rec.id}
                  </span>
                  {rec.isDemoRecord && (
                    <span className="text-[10px] text-amber-500 ml-2">Demo</span>
                  )}
                </div>
                <StatusBadge type="result" value={rec.classification.result} size="sm" />
              </div>

              <p className="text-xs font-medium text-slate-200 line-clamp-1">
                {rec.testType}
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {rec.operatorName} ({rec.operatorId})
                </span>
                <span className="font-mono">{rec.classification.confidence}% Conf</span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-850">
                <StatusBadge type="integrity" value={rec.integrityStatus} size="sm" />
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onVerifyRecord(rec)}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verify
                  </button>
                  <button
                    onClick={() => downloadRecordJson(rec)}
                    className="text-xs text-slate-400 hover:text-slate-200"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRecord && (
        <RecordDetailModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
          onVerify={(rec) => {
            setSelectedRecord(null);
            onVerifyRecord(rec);
          }}
          onPrintReport={(rec) => {
            setSelectedRecord(null);
            onPrintReport(rec);
          }}
        />
      )}
    </div>
  );
};

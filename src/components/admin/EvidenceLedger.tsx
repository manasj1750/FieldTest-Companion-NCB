import React, { useState } from "react";
import {
  Search,
  Download,
  Eye,
  ShieldCheck,
  Send,
  MapPin,
  Clock,
  User,
  Filter,
  Layers,
  ZoomIn,
  X,
} from "lucide-react";
import type { DbTestRecord } from "../../types/auth";
import { StatusBadge } from "../common/StatusBadge";

interface EvidenceLedgerProps {
  tests: DbTestRecord[];
  onSelectTest: (test: DbTestRecord) => void;
  onDispatchTest: (test: DbTestRecord) => void;
  onExportCsv: () => void;
}

export const EvidenceLedger: React.FC<EvidenceLedgerProps> = ({
  tests,
  onSelectTest,
  onDispatchTest,
  onExportCsv,
}) => {
  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] = useState("ALL");
  const [photoModalUrl, setPhotoModalUrl] = useState<string | null>(null);

  const filtered = tests.filter((t) => {
    const matchesResult = resultFilter === "ALL" || t.classificationResult === resultFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      t.id.toLowerCase().includes(q) ||
      t.operatorName.toLowerCase().includes(q) ||
      t.operatorEmail.toLowerCase().includes(q) ||
      t.testType.toLowerCase().includes(q) ||
      t.address.toLowerCase().includes(q);
    return matchesResult && matchesSearch;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl space-y-4 p-5">
      {/* Table Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400" />
            Central Evidence Ledger & Photo Registry
          </h2>
          <p className="text-xs text-slate-400">
            Real-time multi-officer evidence feed automatically anchored to central database.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onExportCsv}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV / Ledger
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Officer Name, Email, Test ID, Drug Assay, Location..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Outcomes ({tests.length})</option>
            <option value="POSITIVE">Presumptive Positive Only</option>
            <option value="NEGATIVE">Negative Only</option>
            <option value="INCONCLUSIVE">Inconclusive Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-800/80 rounded-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="py-3 px-3">Checked Photo</th>
              <th className="py-3 px-4">Test ID & Date</th>
              <th className="py-3 px-4">Operating Officer</th>
              <th className="py-3 px-4">Drug Kit Type</th>
              <th className="py-3 px-4">Result</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">CFSL Lab Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.map((t) => (
              <tr
                key={t.id}
                onClick={() => onSelectTest(t)}
                className="hover:bg-slate-850/50 cursor-pointer transition-colors"
              >
                {/* Photo Thumbnail */}
                <td className="py-2.5 px-3">
                  <div
                    className="relative w-14 h-11 rounded-lg overflow-hidden border border-slate-700 bg-black cursor-zoom-in group"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhotoModalUrl(t.imageData);
                    }}
                    title="Click to zoom specimen photo"
                  >
                    <img
                      src={t.imageData}
                      alt={t.id}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                      <ZoomIn className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </td>

                {/* ID & Date */}
                <td className="py-2.5 px-4 font-mono">
                  <span className="font-bold text-blue-400 block">{t.id}</span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(t.timestamp).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </td>

                {/* Officer Name & Email */}
                <td className="py-2.5 px-4">
                  <div className="font-semibold text-slate-200">{t.operatorName}</div>
                  <div className="text-[11px] text-slate-400 font-mono">{t.operatorEmail}</div>
                  <div className="text-[10px] text-slate-500">{t.operatorId}</div>
                </td>

                {/* Drug Kit Type */}
                <td className="py-2.5 px-4 max-w-[170px] truncate text-slate-300">
                  {t.testType}
                </td>

                {/* Result */}
                <td className="py-2.5 px-4">
                  <StatusBadge type="result" value={t.classificationResult} size="sm" />
                  <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                    {t.confidence}% Confidence
                  </span>
                </td>

                {/* Location */}
                <td className="py-2.5 px-4 text-slate-400 max-w-[160px] truncate">
                  <span className="flex items-center gap-1 text-[11px]">
                    <MapPin className="w-3 h-3 text-slate-500 flex-shrink-0" />
                    {t.address}
                  </span>
                </td>

                {/* Lab Status */}
                <td className="py-2.5 px-4">
                  {t.labDispatchStatus === "DISPATCHED_TO_CFSL" ? (
                    <div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-700 text-[10px] font-bold">
                        CFSL Dispatched
                      </span>
                      {t.dispatchSlipNumber && (
                        <span className="block text-[9px] font-mono text-slate-400 mt-0.5">
                          {t.dispatchSlipNumber}
                        </span>
                      )}
                    </div>
                  ) : t.classificationResult === "POSITIVE" ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDispatchTest(t);
                      }}
                      className="px-2 py-1 rounded bg-amber-950 hover:bg-amber-900 border border-amber-600 text-amber-300 text-[10px] font-bold transition-colors flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" />
                      Dispatch to CFSL
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500">Local Archive</span>
                  )}
                </td>

                {/* Actions */}
                <td className="py-2.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onSelectTest(t)}
                    className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                    title="View Complete Forensic Record"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Lightbox Zoom Modal for Photo */}
      {photoModalUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          onClick={() => setPhotoModalUrl(null)}
        >
          <div className="relative max-w-3xl max-h-[85vh] p-2 bg-slate-900 rounded-2xl border border-slate-700">
            <button
              onClick={() => setPhotoModalUrl(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 text-white hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={photoModalUrl}
              alt="High Resolution Specimen"
              className="max-h-[80vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

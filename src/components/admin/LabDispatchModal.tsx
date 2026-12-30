import React, { useState } from "react";
import { X, Send, ShieldAlert, CheckCircle2, FileText, AlertTriangle } from "lucide-react";
import type { DbTestRecord } from "../../types/auth";
import { dispatchToCfslApi } from "../../services/api/apiClient";

interface LabDispatchModalProps {
  test: DbTestRecord | null;
  onClose: () => void;
  onSuccess: (updated: DbTestRecord) => void;
}

export const LabDispatchModal: React.FC<LabDispatchModalProps> = ({
  test,
  onClose,
  onSuccess,
}) => {
  if (!test) return null;

  const [slipNumber, setSlipNumber] = useState(
    `CFSL-${test.id.slice(8)}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [receivingLab, setReceivingLab] = useState(
    "Central Forensic Science Laboratory (CFSL), New Delhi"
  );
  const [courierNotes, setCourierNotes] = useState(
    "Tamper-evident sealed specimen container. Reagent color shift verified."
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const updated = await dispatchToCfslApi(
        test.id,
        slipNumber,
        "Supt. S. K. Mehta (admin@ncb.gov.in)"
      );
      onSuccess(updated);
      onClose();
    } catch (err: any) {
      setError(err.message || "Dispatch failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-6">
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-purple-950 text-purple-400 border border-purple-700">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Dispatch to Confirmatory Laboratory
              </h2>
              <p className="text-xs text-slate-400">
                Formal chain-of-custody transfer to Central Forensic Science Lab (CFSL)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-lg bg-red-950/80 border border-red-600 text-red-200">
              {error}
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-850 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Presumptive Test ID:</span>
              <span className="font-mono text-blue-400 font-bold">{test.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Presumptive Result:</span>
              <span className="font-bold text-red-400">
                {test.classificationResult} ({test.confidence}% Conf)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Operating Officer:</span>
              <span className="text-slate-200">{test.operatorName} ({test.operatorEmail})</span>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">
              CFSL Dispatch Slip / Chain-of-Custody Tracking Number
            </label>
            <input
              type="text"
              required
              value={slipNumber}
              onChange={(e) => setSlipNumber(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">
              Designated Forensic Laboratory
            </label>
            <select
              value={receivingLab}
              onChange={(e) => setReceivingLab(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200"
            >
              <option value="Central Forensic Science Laboratory (CFSL), New Delhi">
                Central Forensic Science Laboratory (CFSL), New Delhi
              </option>
              <option value="State Forensic Science Laboratory (SFSL), Mumbai">
                State Forensic Science Laboratory (SFSL), Mumbai
              </option>
              <option value="Central Forensic Science Laboratory (CFSL), Kolkata">
                Central Forensic Science Laboratory (CFSL), Kolkata
              </option>
              <option value="Forensic Science Laboratory (FSL), Bengaluru">
                Forensic Science Laboratory (FSL), Bengaluru
              </option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">
              Evidence Seal & Courier Transfer Notes
            </label>
            <textarea
              rows={2}
              value={courierNotes}
              onChange={(e) => setCourierNotes(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-md shadow-purple-600/30 transition-colors flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {loading ? "Generating Slip..." : "Confirm Formal CFSL Dispatch"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

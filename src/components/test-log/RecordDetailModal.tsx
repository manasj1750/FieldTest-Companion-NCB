import React, { useState } from "react";
import {
  X,
  ShieldCheck,
  Download,
  Printer,
  MapPin,
  Clock,
  User,
  Hash,
  KeyRound,
  FileCheck,
  AlertTriangle,
  Calendar,
  Layers,
  Sparkles,
} from "lucide-react";
import type { TestRecord } from "../../types/testRecord";
import { StatusBadge } from "../common/StatusBadge";
import { HashDisplay } from "../common/HashDisplay";
import { DisclaimerBanner } from "../common/DisclaimerBanner";
import { downloadRecordJson } from "../../services/export/reportGenerator";

interface RecordDetailModalProps {
  record: TestRecord | null;
  onClose: () => void;
  onVerify: (record: TestRecord) => void;
  onPrintReport: (record: TestRecord) => void;
}

export const RecordDetailModal: React.FC<RecordDetailModalProps> = ({
  record,
  onClose,
  onVerify,
  onPrintReport,
}) => {
  if (!record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-6">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-950 border border-blue-700 flex items-center justify-center text-blue-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-mono font-bold text-white">
                  {record.id}
                </h2>
                {record.isDemoRecord && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 border border-amber-800 text-amber-300 font-semibold">
                    DEMO RECORD
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Presumptive Field Testing Forensic Record
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Statutory Disclaimer */}
          <DisclaimerBanner />

          {/* Top Result Banner */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold">
                Presumptive Classification
              </span>
              <div className="mt-1 flex items-center gap-3">
                <StatusBadge type="result" value={record.classification.result} size="lg" />
                <span className="text-xs sm:text-sm font-semibold text-slate-300">
                  Confidence: <span className="text-white font-mono">{record.classification.confidence}%</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-2 max-w-xl leading-relaxed">
                {record.classification.analysisSummary}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <StatusBadge type="calibration" value={record.classification.calibrationQuality} size="sm" />
              <StatusBadge type="integrity" value={record.integrityStatus} size="sm" />
            </div>
          </div>

          {/* Grid: Image and Test Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Captured Image Preview */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <span>Field Image & Colorimetry Sample</span>
              </h3>

              <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-black aspect-[4/3] flex items-center justify-center">
                <img
                  src={record.image.data}
                  alt={record.id}
                  className="w-full h-full object-contain"
                />
                <div className="absolute bottom-2 left-2 bg-slate-950/80 px-2 py-1 rounded text-[10px] font-mono text-slate-400 border border-slate-800">
                  {record.image.width} x {record.image.height} px
                </div>
              </div>

              {/* Spectral metrics */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-850">
                  <div className="text-[10px] text-slate-400">Hue (H)</div>
                  <div className="font-mono font-bold text-white mt-0.5">
                    {record.classification.observedHue}°
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-850">
                  <div className="text-[10px] text-slate-400">Saturation</div>
                  <div className="font-mono font-bold text-white mt-0.5">
                    {(record.classification.observedSaturation * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-850">
                  <div className="text-[10px] text-slate-400">Sharpness</div>
                  <div className="font-mono font-bold text-white mt-0.5">
                    {record.calibrationData.sharpness}
                  </div>
                </div>
              </div>
            </div>

            {/* Test Metadata & Location */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Specimen & Operational Information
              </h3>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-2.5 text-xs">
                <div className="flex justify-between border-b border-slate-850 pb-2">
                  <span className="text-slate-400">Kit Assay Name:</span>
                  <span className="font-semibold text-slate-200 text-right max-w-[200px] truncate">
                    {record.testType}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-850 pb-2">
                  <span className="text-slate-400">Batch / Lot Number:</span>
                  <span className="font-mono text-slate-200">{record.kitBatchNumber}</span>
                </div>
                <div className="flex justify-between border-b border-slate-850 pb-2">
                  <span className="text-slate-400">Sample Reference ID:</span>
                  <span className="font-mono text-slate-200">
                    {record.sampleReference || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-850 pb-2">
                  <span className="text-slate-400">Officer / Operator:</span>
                  <span className="font-medium text-slate-200">
                    {record.operatorName} ({record.operatorId})
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-850 pb-2">
                  <span className="text-slate-400">Acquisition Timestamp:</span>
                  <span className="font-mono text-slate-200">
                    {new Date(record.timestamp).toLocaleString()}
                  </span>
                </div>
                {record.notes && (
                  <div className="pt-1">
                    <span className="text-slate-400 block mb-1">Field Notes:</span>
                    <p className="text-slate-300 italic bg-slate-900/80 p-2 rounded">
                      {record.notes}
                    </p>
                  </div>
                )}
              </div>

              {/* Location Card */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 flex items-start gap-3 text-xs">
                <div className="p-2 rounded-lg bg-blue-950/60 text-blue-400 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-slate-200">
                    GPS Coordinates at Test Time
                  </span>
                  <p className="text-slate-400 mt-0.5">{record.location.address}</p>
                  <p className="font-mono text-slate-300 mt-1">
                    Lat: {record.location.latitude.toFixed(6)}°, Lon: {record.location.longitude.toFixed(6)}°
                  </p>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Accuracy: ±{record.location.accuracy}m
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cryptographic Integrity & Tamper Seals */}
          <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-blue-400" />
                Cryptographic Tamper-Evidence & Digital Signatures
              </h3>
              <button
                onClick={() => onVerify(record)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-700 text-xs font-semibold transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                Verify Integrity Now
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <HashDisplay label="Image Binary SHA-256 Hash" hash={record.image.sha256} />
              <HashDisplay label="Canonical Record SHA-256 Hash" hash={record.recordHash} />
            </div>

            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center justify-between text-slate-300">
                <span>
                  <strong>Algorithm: </strong>
                  <span className="font-mono">{record.signature.algorithm}</span>
                </span>
                <span>
                  <strong>Key Fingerprint: </strong>
                  <span className="font-mono text-cyan-300">
                    {record.signature.publicKeyFingerprint}
                  </span>
                </span>
              </div>
              <div className="font-mono text-[10px] text-slate-500 break-all select-all pt-1">
                SIG: {record.signature.value}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => onVerify(record)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-600/50 text-xs sm:text-sm font-semibold transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            Open in Verifier
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPrintReport(record)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold border border-slate-700 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print Report
            </button>

            <button
              onClick={() => downloadRecordJson(record)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

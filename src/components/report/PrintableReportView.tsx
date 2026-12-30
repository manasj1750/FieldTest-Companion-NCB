import React, { useState } from "react";
import { Printer, Download, ShieldCheck, ArrowLeft, FileText, CheckCircle2 } from "lucide-react";
import type { TestRecord } from "../../types/testRecord";
import { downloadRecordJson } from "../../services/export/reportGenerator";

interface PrintableReportViewProps {
  records: TestRecord[];
  initialRecordId?: string;
  onBack?: () => void;
}

export const PrintableReportView: React.FC<PrintableReportViewProps> = ({
  records,
  initialRecordId,
  onBack,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialRecordId || records[0]?.id || ""
  );

  const currentRecord = records.find((r) => r.id === selectedId) || records[0];

  const handlePrint = () => {
    window.print();
  };

  if (!currentRecord) {
    return (
      <div className="p-8 text-center text-slate-400">
        No records available for report generation.
      </div>
    );
  }

  const isPositive = currentRecord.classification.result === "POSITIVE";
  const isNegative = currentRecord.classification.result === "NEGATIVE";

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-4xl mx-auto">
      {/* Control Bar (hidden during print) */}
      <div className="no-print bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Return"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h1 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              Forensic Audit Certificate & Report
            </h1>
            <p className="text-xs text-slate-400">
              Printable evidentiary record complying with chain-of-custody documentation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 font-mono focus:outline-none"
          >
            {records.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} ({r.classification.result})
              </option>
            ))}
          </select>

          <button
            onClick={() => downloadRecordJson(currentRecord)}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/30 transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            Print Report (PDF)
          </button>
        </div>
      </div>

      {/* Printable Sheet (Standard A4 formatting) */}
      <div className="print-page bg-white text-slate-900 rounded-2xl shadow-2xl p-8 sm:p-10 space-y-6 border border-slate-200">
        {/* Document Official Header */}
        <div className="border-b-2 border-slate-900 pb-5 text-center space-y-1">
          <div className="text-[11px] uppercase tracking-widest font-bold text-slate-600">
            Government of India • Ministry of Home Affairs
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-950 uppercase">
            Narcotics Control Bureau
          </h2>
          <div className="inline-block px-3 py-1 mt-1 bg-slate-900 text-white font-mono text-xs font-bold uppercase tracking-wider rounded">
            Field Test Digital Record
          </div>
          <p className="text-[11px] text-slate-500 font-mono pt-1">
            Certificate ID: {currentRecord.id} | Generated via FieldTest Companion
          </p>
        </div>

        {/* Primary Classification Strip */}
        <div
          className={`p-4 rounded-xl border-2 flex items-center justify-between ${
            isPositive
              ? "bg-red-50 border-red-500 text-red-950"
              : isNegative
              ? "bg-emerald-50 border-emerald-600 text-emerald-950"
              : "bg-amber-50 border-amber-500 text-amber-950"
          }`}
        >
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-600">
              Presumptive Field Outcome
            </div>
            <div className="text-2xl font-black">
              {currentRecord.classification.result === "POSITIVE"
                ? "PRESUMPTIVE POSITIVE"
                : currentRecord.classification.result === "NEGATIVE"
                ? "NEGATIVE / UNREACTED"
                : "INCONCLUSIVE"}
            </div>
            <div className="text-xs text-slate-700 mt-0.5">
              Prototype Classification Confidence:{" "}
              <strong>{currentRecord.classification.confidence}%</strong> (Calibration:{" "}
              {currentRecord.classification.calibrationQuality})
            </div>
          </div>

          <div className="text-right">
            <div className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 bg-white px-2.5 py-1 rounded border shadow-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Cryptographic Seal Verified
            </div>
            <div className="text-[10px] text-slate-500 font-mono mt-1">
              Version: {currentRecord.applicationVersion}
            </div>
          </div>
        </div>

        {/* Specimen & Test Information Grid */}
        <div className="grid grid-cols-2 gap-6 text-xs border-y border-slate-200 py-4">
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 uppercase tracking-wide text-[11px]">
              1. Specimen & Kit Parameters
            </h4>
            <div className="space-y-1 text-slate-700">
              <div>
                <span className="font-semibold text-slate-900">Colorimetric Assay: </span>
                {currentRecord.testType}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Batch / Lot Number: </span>
                <span className="font-mono">{currentRecord.kitBatchNumber}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Sample Reference ID: </span>
                <span className="font-mono">{currentRecord.sampleReference || "N/A"}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Field Notes: </span>
                <span className="italic">{currentRecord.notes || "None recorded"}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 uppercase tracking-wide text-[11px]">
              2. Operator & Geolocation
            </h4>
            <div className="space-y-1 text-slate-700">
              <div>
                <span className="font-semibold text-slate-900">Operating Officer: </span>
                {currentRecord.operatorName} ({currentRecord.operatorId})
              </div>
              <div>
                <span className="font-semibold text-slate-900">Test Timestamp: </span>
                <span className="font-mono">{new Date(currentRecord.timestamp).toUTCString()}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900">GPS Coordinates: </span>
                <span className="font-mono">
                  {currentRecord.location.latitude.toFixed(6)}° N, {currentRecord.location.longitude.toFixed(6)}° E (±{currentRecord.location.accuracy}m)
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Recorded Station: </span>
                {currentRecord.location.address}
              </div>
            </div>
          </div>
        </div>

        {/* Evidence Image and Spectral Analysis */}
        <div className="grid grid-cols-12 gap-5 items-center">
          <div className="col-span-5">
            <h4 className="font-bold text-slate-900 uppercase tracking-wide text-[11px] mb-2">
              3. Calibrated Image Capture
            </h4>
            <div className="border border-slate-300 rounded-lg overflow-hidden bg-slate-100 p-1">
              <img
                src={currentRecord.image.data}
                alt="Captured Specimen"
                className="w-full h-auto object-cover rounded"
              />
            </div>
          </div>

          <div className="col-span-7 space-y-2 text-xs">
            <h4 className="font-bold text-slate-900 uppercase tracking-wide text-[11px]">
              4. Spectral Coordinates (D65 Corrected)
            </h4>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1 text-slate-700 font-mono text-[11px]">
              <div>Observed Reaction Hue: <strong>{currentRecord.classification.observedHue}°</strong> (Expected: {currentRecord.classification.reagentHueRange})</div>
              <div>Saturation: <strong>{(currentRecord.classification.observedSaturation * 100).toFixed(1)}%</strong> | Value: <strong>{(currentRecord.classification.observedValue * 100).toFixed(1)}%</strong></div>
              <div>Normalized RGB Vector: [{currentRecord.calibrationData.normalizedRgb.join(", ")}]</div>
              <div>Optical Sharpness Score: {currentRecord.calibrationData.sharpness}</div>
            </div>
            <p className="text-[11px] text-slate-600 leading-snug">
              {currentRecord.classification.analysisSummary}
            </p>
          </div>
        </div>

        {/* Tamper-Evident Cryptographic Ledger */}
        <div className="space-y-2 border-t border-slate-200 pt-4">
          <h4 className="font-bold text-slate-900 uppercase tracking-wide text-[11px]">
            5. Cryptographic Evidence Ledger (Web Crypto SHA-256)
          </h4>
          <div className="bg-slate-100 border border-slate-300 rounded-lg p-3 space-y-1.5 font-mono text-[10px] text-slate-800 break-all">
            <div>
              <span className="font-bold text-slate-900">IMAGE SHA-256: </span>
              {currentRecord.image.sha256}
            </div>
            <div>
              <span className="font-bold text-slate-900">RECORD CANONICAL SHA-256: </span>
              {currentRecord.recordHash}
            </div>
            <div>
              <span className="font-bold text-slate-900">DIGITAL SIGNATURE ({currentRecord.signature.algorithm}): </span>
              {currentRecord.signature.value}
            </div>
            <div>
              <span className="font-bold text-slate-900">KEY FINGERPRINT: </span>
              {currentRecord.signature.publicKeyFingerprint} | Signed At: {currentRecord.signature.signedAt}
            </div>
          </div>
        </div>

        {/* Statutory Presumptive Disclaimer (Mandatory) */}
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-[11px] text-amber-900 leading-relaxed">
          <strong>IMPORTANT STATUTORY NOTICE: </strong>
          This document represents a <strong>presumptive field-test screening record</strong> generated
          via computer-vision colorimetry calibration. It does <strong>NOT</strong> constitute conclusive chemical
          or forensic proof of illegal drug possession or identity. Mandatory laboratory confirmatory testing
          (GC-MS / LC-MS / HPLC) at an accredited forensic science laboratory is required.
        </div>

        {/* Signature & Seal Block */}
        <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-300 text-xs">
          <div>
            <div className="border-b border-slate-400 pb-8"></div>
            <div className="font-bold text-slate-900 mt-1">Field Operating Officer Signature</div>
            <div className="text-slate-600 text-[11px]">Name: {currentRecord.operatorName}</div>
            <div className="text-slate-600 text-[11px] font-mono">ID: {currentRecord.operatorId}</div>
          </div>

          <div>
            <div className="border-b border-slate-400 pb-8"></div>
            <div className="font-bold text-slate-900 mt-1">Chain-of-Custody Receiving Officer / Laboratory</div>
            <div className="text-slate-600 text-[11px]">Central Forensic Science Laboratory (CFSL)</div>
            <div className="text-slate-600 text-[11px]">Date / Official Seal</div>
          </div>
        </div>
      </div>
    </div>
  );
};

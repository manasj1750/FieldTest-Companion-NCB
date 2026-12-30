import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  FileCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Bug,
  KeyRound,
  Hash,
  Clock,
  User,
  ArrowRight,
} from "lucide-react";
import type { TestRecord } from "../../types/testRecord";
import { verifyRecordIntegrity } from "../../services/crypto/signer";
import { StatusBadge } from "../common/StatusBadge";
import { HashDisplay } from "../common/HashDisplay";

interface VerificationViewProps {
  records: TestRecord[];
  initialRecordId?: string;
  onUpdateRecordStatus?: (record: TestRecord) => void;
}

export const VerificationView: React.FC<VerificationViewProps> = ({
  records,
  initialRecordId,
  onUpdateRecordStatus,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialRecordId || records[0]?.id || ""
  );
  const [activeRecord, setActiveRecord] = useState<TestRecord | null>(null);

  // Verification results
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    isValid: boolean;
    imageHashMatch: boolean;
    recordHashMatch: boolean;
    signatureValid: boolean;
    computedImageHash: string;
    computedRecordHash: string;
    details: string[];
  } | null>(null);

  // Tamper simulation state
  const [isTampered, setIsTampered] = useState(false);
  const [tamperDescription, setTamperDescription] = useState<string | null>(null);

  // Load record when selectedId changes
  useEffect(() => {
    const found = records.find((r) => r.id === selectedId);
    if (found) {
      setActiveRecord(JSON.parse(JSON.stringify(found))); // deep clone
      setIsTampered(false);
      setTamperDescription(null);
    }
  }, [selectedId, records]);

  // Run verification whenever activeRecord changes
  useEffect(() => {
    if (!activeRecord) {
      setVerificationResult(null);
      return;
    }

    let isMounted = true;
    setIsVerifying(true);

    verifyRecordIntegrity(activeRecord)
      .then((res) => {
        if (isMounted) {
          setVerificationResult(res);
          setIsVerifying(false);
        }
      })
      .catch((err) => {
        console.error("Verification error:", err);
        if (isMounted) setIsVerifying(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeRecord]);

  // Simulate Tampering: Injects unauthorized modification into record payload
  const handleSimulateTampering = () => {
    if (!activeRecord) return;
    const modified = JSON.parse(JSON.stringify(activeRecord)) as TestRecord;

    // Flip classification result or tweak timestamp
    if (modified.classification.result === "NEGATIVE") {
      modified.classification.result = "POSITIVE";
      setTamperDescription("Modified Classification from NEGATIVE to POSITIVE");
    } else if (modified.classification.result === "POSITIVE") {
      modified.classification.result = "NEGATIVE";
      setTamperDescription("Modified Classification from POSITIVE to NEGATIVE");
    } else {
      modified.classification.confidence = 99.9;
      setTamperDescription("Modified Confidence score to 99.9%");
    }

    modified.integrityStatus = "FAILED";
    setIsTampered(true);
    setActiveRecord(modified);
  };

  // Restore Original Clean Record
  const handleRestoreOriginal = () => {
    const original = records.find((r) => r.id === selectedId);
    if (original) {
      setActiveRecord(JSON.parse(JSON.stringify(original)));
      setIsTampered(false);
      setTamperDescription(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-12">
      {/* Top Banner */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-blue-400" />
          Tamper Verification & Integrity Audit
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Cryptographically re-hashes canonical records and validates local ECDSA signatures to
          detect any unauthorized post-acquisition modifications.
        </p>
      </div>

      {/* Record Selector & Tamper Test Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-8">
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Select Record to Audit:
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500"
            >
              {records.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id} — {r.classification.result} ({r.operatorName}) —{" "}
                  {new Date(r.timestamp).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4 flex items-end gap-2 pt-2 sm:pt-0">
            {isTampered ? (
              <button
                onClick={handleRestoreOriginal}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-md"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Restore Clean Record
              </button>
            ) : (
              <button
                onClick={handleSimulateTampering}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-600/60 text-rose-200 text-xs font-bold transition-colors shadow-md"
                title="Inject unauthorized alteration to test cryptographic mismatch"
              >
                <Bug className="w-3.5 h-3.5 text-rose-400" />
                Simulate Tampering
              </button>
            )}
          </div>
        </div>

        {/* Tamper Warning Banner if Active */}
        {isTampered && (
          <div className="p-3 rounded-lg bg-rose-950/70 border border-rose-600/70 text-xs text-rose-200 flex items-start gap-2.5 animate-pulse">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-rose-300">Active Tamper Simulation: </span>
              {tamperDescription}. The in-memory payload differs from the sealed cryptographic hash!
            </div>
          </div>
        )}
      </div>

      {/* Main Verification Status Card */}
      {verificationResult && activeRecord && (
        <div
          className={`p-6 sm:p-7 rounded-2xl border transition-all ${
            verificationResult.isValid
              ? "bg-gradient-to-b from-emerald-950/40 via-slate-900 to-slate-900 border-emerald-500/50 shadow-xl shadow-emerald-950/30"
              : "bg-gradient-to-b from-rose-950/50 via-slate-900 to-slate-900 border-rose-500/60 shadow-xl shadow-rose-950/40"
          }`}
        >
          {/* Header & Main Verdict */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  verificationResult.isValid
                    ? "bg-emerald-950 border border-emerald-500 text-emerald-400"
                    : "bg-rose-950 border border-rose-500 text-rose-400"
                }`}
              >
                {verificationResult.isValid ? (
                  <ShieldCheck className="w-7 h-7" />
                ) : (
                  <ShieldAlert className="w-7 h-7" />
                )}
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-widest font-mono font-bold text-slate-400">
                  Cryptographic Audit Outcome
                </span>
                <h2
                  className={`text-xl sm:text-2xl font-black tracking-tight ${
                    verificationResult.isValid ? "text-emerald-300" : "text-rose-400"
                  }`}
                >
                  {verificationResult.isValid
                    ? "RECORD INTEGRITY VERIFIED"
                    : "RECORD INTEGRITY FAILED"}
                </h2>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1.5 ${
                verificationResult.isValid
                  ? "bg-emerald-900/60 border border-emerald-500 text-emerald-300"
                  : "bg-rose-900/60 border border-rose-500 text-rose-300"
              }`}
            >
              {verificationResult.isValid ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Cryptographic Seal Intact
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  Hash Mismatch Detected
                </>
              )}
            </span>
          </div>

          {/* Subsystem Verifications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-5">
            {/* 1. Image Hash */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-medium">Image SHA-256</span>
                {verificationResult.imageHashMatch ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                )}
              </div>
              <div
                className={`font-semibold text-xs ${
                  verificationResult.imageHashMatch ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {verificationResult.imageHashMatch ? "Matches Pixel Buffer" : "Image Tampered!"}
              </div>
            </div>

            {/* 2. Canonical Record Hash */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-medium">Record SHA-256</span>
                {verificationResult.recordHashMatch ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                )}
              </div>
              <div
                className={`font-semibold text-xs ${
                  verificationResult.recordHashMatch ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {verificationResult.recordHashMatch ? "Canonical Seal Matched" : "Data Modified!"}
              </div>
            </div>

            {/* 3. ECDSA Digital Signature */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-medium">ECDSA P-256 Sign</span>
                {verificationResult.signatureValid ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                )}
              </div>
              <div
                className={`font-semibold text-xs ${
                  verificationResult.signatureValid ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {verificationResult.signatureValid ? "Valid Device Signature" : "Signature Invalid!"}
              </div>
            </div>
          </div>

          {/* Detailed Hash Comparison Table */}
          <div className="space-y-3 pt-2">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Original Sealed Record Hash (Stored):</span>
                <span className="font-mono text-[11px] text-slate-400">Expected</span>
              </div>
              <div className="p-2.5 rounded bg-slate-950 font-mono text-xs text-slate-300 border border-slate-850 break-all select-all">
                {activeRecord.recordHash}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Recalculated Canonical Hash (Computed Now):</span>
                <span
                  className={`font-mono text-[11px] font-bold ${
                    verificationResult.recordHashMatch ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {verificationResult.recordHashMatch ? "MATCH" : "MISMATCH"}
                </span>
              </div>
              <div
                className={`p-2.5 rounded font-mono text-xs border break-all select-all ${
                  verificationResult.recordHashMatch
                    ? "bg-slate-950 border-emerald-900/60 text-emerald-300"
                    : "bg-rose-950/40 border-rose-600 text-rose-200"
                }`}
              >
                {verificationResult.computedRecordHash}
              </div>
            </div>
          </div>

          {/* Audit Trail Details */}
          <div className="mt-5 pt-4 border-t border-slate-800 space-y-1.5 text-xs text-slate-400">
            <div className="font-bold text-slate-300 mb-1">Cryptographic Audit Trail:</div>
            {verificationResult.details.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

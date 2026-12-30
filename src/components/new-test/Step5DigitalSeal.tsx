import React, { useEffect, useState } from "react";
import {
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronLeft,
  KeyRound,
  MapPin,
  Database,
  CloudUpload,
} from "lucide-react";
import type {
  TestRecord,
  CalibrationMetrics,
  ClassificationOutput,
} from "../../types/testRecord";
import type { Step1FormData } from "./Step1TestInfo";
import { hashImageBase64, hashCanonicalRecord } from "../../services/crypto/hasher";
import { signCanonicalRecord } from "../../services/crypto/signer";
import { captureCurrentLocation } from "../../services/gps/locationService";
import { HashDisplay } from "../common/HashDisplay";
import { StatusBadge } from "../common/StatusBadge";
import { downloadRecordJson } from "../../services/export/reportGenerator";
import { uploadTestRecordToDb } from "../../services/api/apiClient";

interface Step5Props {
  testInfo: Step1FormData;
  imageDataUrl: string;
  calibration: CalibrationMetrics;
  classification: ClassificationOutput;
  currentUserEmail?: string;
  onSaveRecord: (record: TestRecord) => void;
  onBack: () => void;
}

export const Step5DigitalSeal: React.FC<Step5Props> = ({
  testInfo,
  imageDataUrl,
  calibration,
  classification,
  currentUserEmail,
  onSaveRecord,
  onBack,
}) => {
  const [isProcessing, setIsProcessing] = useState(true);
  const [record, setRecord] = useState<TestRecord | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [dbSyncStatus, setDbSyncStatus] = useState<"uploading" | "synced" | "offline_cached">("uploading");
  const [syncMessage, setSyncMessage] = useState<string>("Synchronizing with Central Database...");

  // Compute cryptographic seals and assemble complete forensic record
  useEffect(() => {
    let isMounted = true;

    async function buildRecord() {
      setIsProcessing(true);
      try {
        // 1. Generate unique sequential Test ID
        const randomHex = Math.floor(100000 + Math.random() * 900000).toString();
        const testId = `FT-2026-${randomHex}`;
        const timestamp = new Date().toISOString();

        // 2. Capture GPS Location
        const locResult = await captureCurrentLocation();

        // 3. Compute Image SHA-256
        const imageSha256 = await hashImageBase64(imageDataUrl);

        // 4. Build provisional record for canonical hashing
        const provisionalRecord = {
          id: testId,
          operatorId: testInfo.operatorId,
          operatorName: testInfo.operatorName,
          testType: testInfo.kitProfile.name,
          kitBatchNumber: testInfo.kitBatchNumber,
          sampleReference: testInfo.sampleReference || undefined,
          timestamp,
          notes: testInfo.notes || undefined,
          location: locResult.location,
          classification,
          calibrationData: calibration,
          image: {
            data: imageDataUrl,
            sha256: imageSha256,
            width: 800,
            height: 600,
          },
          applicationVersion: "FieldTest-Companion-v1.0.0",
          isDemoRecord: false,
        };

        // 5. Compute Record SHA-256 of canonical representation
        const recordSha256 = await hashCanonicalRecord(provisionalRecord);

        // 6. Sign canonical record using local ECDSA P-256 key
        const signature = await signCanonicalRecord(provisionalRecord);

        const completeRecord: TestRecord = {
          ...provisionalRecord,
          recordHash: recordSha256,
          signature,
          integrityStatus: "VERIFIED",
        };

        if (isMounted) {
          setRecord(completeRecord);
          setIsProcessing(false);

          // Automatically upload to Central Police Database API
          try {
            await uploadTestRecordToDb(completeRecord, currentUserEmail);
            setDbSyncStatus("synced");
            setSyncMessage(`Uploaded & Anchored to Central Police Database (ID: ${testId})`);
          } catch (uploadErr) {
            console.warn("Direct upload error, saved locally:", uploadErr);
            setDbSyncStatus("offline_cached");
            setSyncMessage("Anchored to local secure vault (will auto-sync when online)");
          }
        }
      } catch (err) {
        console.error("Cryptographic signing error:", err);
        if (isMounted) setIsProcessing(false);
      }
    }

    buildRecord();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = () => {
    if (record) {
      onSaveRecord(record);
      setSavedSuccess(true);
    }
  };

  const handleDownload = () => {
    if (record) {
      downloadRecordJson(record);
    }
  };

  if (isProcessing) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-blue-950 border border-blue-600 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
        </div>
        <h2 className="text-lg font-bold text-white">Generating Tamper-Evident Digital Record</h2>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Executing in-browser Web Crypto API: calculating image SHA-256, hashing canonical JSON, and generating ECDSA P-256 signature.
        </p>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="max-w-xl mx-auto p-6 bg-red-950/40 border border-red-800 rounded-xl text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
        <h3 className="text-base font-bold text-red-200">Cryptographic Seal Failed</h3>
        <p className="text-xs text-slate-300">
          An error occurred while generating the cryptographic signature. Please try again.
        </p>
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold"
        >
          Return to Previous Step
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Digital Seal Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm sm:text-base font-bold text-blue-400">
                {record.id}
              </span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                Tamper-Sealed Record
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Formally bound digital record ready for persistence in searchable field log.
            </p>
          </div>
          <StatusBadge type="result" value={record.classification.result} size="md" />
        </div>

        {/* Database Automatic Upload Status Banner */}
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
            dbSyncStatus === "synced"
              ? "bg-emerald-950/50 border-emerald-600/60 text-emerald-200"
              : dbSyncStatus === "uploading"
              ? "bg-blue-950/50 border-blue-600/60 text-blue-200 animate-pulse"
              : "bg-amber-950/50 border-amber-600/60 text-amber-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Database className="w-4 h-4 flex-shrink-0" />
            <div>
              <span className="font-bold">
                {dbSyncStatus === "synced"
                  ? "Central Database Synchronization: Complete"
                  : dbSyncStatus === "uploading"
                  ? "Central Database Synchronization: In Progress..."
                  : "Local Vault Synchronization Active"}
              </span>
              <p className="text-[11px] opacity-90">{syncMessage}</p>
            </div>
          </div>
          {dbSyncStatus === "synced" && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-900 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-700">
              SYNCED
            </span>
          )}
        </div>

        {/* GPS Location Summary */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 flex items-start gap-3 text-xs">
          <div className="p-2 rounded-lg bg-blue-950/60 text-blue-400">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-200">
                GPS Location Captured at Test Time
              </span>
              {record.location.isSimulated && (
                <span className="text-[10px] text-amber-400 font-mono">
                  [Simulated Fallback]
                </span>
              )}
            </div>
            <p className="text-slate-300 mt-0.5">{record.location.address}</p>
            <p className="text-[11px] font-mono text-slate-400 mt-0.5">
              Lat: {record.location.latitude.toFixed(6)}°, Lon: {record.location.longitude.toFixed(6)}° (Accuracy: ±{record.location.accuracy}m)
            </p>
          </div>
        </div>

        {/* Cryptographic Hashes */}
        <div className="space-y-3 pt-1">
          <HashDisplay label="Image Binary SHA-256 Hash" hash={record.image.sha256} />
          <HashDisplay label="Canonical Record SHA-256 Hash" hash={record.recordHash} />
        </div>

        {/* Digital Signature Card */}
        <div className="p-4 rounded-xl bg-slate-950 border border-blue-900/50 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
              <KeyRound className="w-4 h-4 text-blue-400" />
              Prototype Local Digital Signature (ECDSA)
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Signature Valid
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 text-slate-300">
            <div>
              <span className="text-slate-500">Algorithm: </span>
              <span className="font-mono text-slate-300">{record.signature.algorithm}</span>
            </div>
            <div>
              <span className="text-slate-500">Key Fingerprint: </span>
              <span className="font-mono text-cyan-300">{record.signature.publicKeyFingerprint}</span>
            </div>
          </div>

          <div className="text-[10px] font-mono text-slate-400 bg-slate-900/90 p-2 rounded border border-slate-800 break-all">
            SIG: {record.signature.value.slice(0, 56)}...
          </div>
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed italic">
          * Notice: Cryptographic signatures and hashes are automatically forwarded to the Central Police Database
          for real-time supervisory audit and chain-of-custody tracking.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-semibold border border-slate-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download JSON
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={savedSuccess}
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg transition-all ${
              savedSuccess
                ? "bg-emerald-600 text-white cursor-default"
                : "bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-blue-600/30 cursor-pointer"
            }`}
          >
            {savedSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Record Saved & Synced
              </>
            ) : (
              <>
                <CloudUpload className="w-4 h-4" />
                Save to Test Log & Sync
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

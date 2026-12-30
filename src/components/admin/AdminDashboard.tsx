import React, { useEffect, useState } from "react";
import {
  ShieldAlert,
  MapPin,
  Layers,
  UserCheck,
  Download,
  RefreshCw,
  Send,
  FileCheck,
  AlertTriangle,
  Building,
  Sparkles,
  Database,
} from "lucide-react";
import type { DbTestRecord, OfficerStats, AdminSummary, UserAccount } from "../../types/auth";
import type { TestRecord } from "../../types/testRecord";
import { fetchAllDbTests, fetchAdminSummaryApi } from "../../services/api/apiClient";
import { GeoLocationMap } from "./GeoLocationMap";
import { EvidenceLedger } from "./EvidenceLedger";
import { OfficerMonitor } from "./OfficerMonitor";
import { DatabaseInspector } from "./DatabaseInspector";
import { LabDispatchModal } from "./LabDispatchModal";
import { RecordDetailModal } from "../test-log/RecordDetailModal";
import { DisclaimerBanner } from "../common/DisclaimerBanner";

interface AdminDashboardProps {
  currentUser: UserAccount;
  onVerifyRecord: (record: TestRecord) => void;
  onPrintReport: (record: TestRecord) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onVerifyRecord,
  onPrintReport,
}) => {
  const [activeTab, setActiveTab] = useState<"map" | "ledger" | "officers" | "database">("ledger");
  const [tests, setTests] = useState<DbTestRecord[]>([]);
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const [dispatchTestTarget, setDispatchTestTarget] = useState<DbTestRecord | null>(null);
  const [detailModalRecord, setDetailModalRecord] = useState<TestRecord | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allTests, sum] = await Promise.all([
        fetchAllDbTests(),
        fetchAdminSummaryApi().catch(() => null),
      ]);
      setTests(allTests);
      setSummary(sum);
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDispatchSuccess = (updated: DbTestRecord) => {
    setTests((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    if (summary) {
      setSummary({ ...summary, dispatchedToLab: summary.dispatchedToLab + 1 });
    }
  };

  // Convert DbTestRecord to TestRecord for RecordDetailModal
  const handleOpenDetailModal = (dbRec: DbTestRecord) => {
    const fullRec: TestRecord = {
      id: dbRec.id,
      operatorId: dbRec.operatorId,
      operatorName: dbRec.operatorName,
      testType: dbRec.testType,
      kitBatchNumber: dbRec.kitBatchNumber,
      sampleReference: dbRec.sampleReference,
      timestamp: dbRec.timestamp,
      notes: dbRec.notes,
      location: {
        latitude: dbRec.latitude,
        longitude: dbRec.longitude,
        accuracy: dbRec.accuracy,
        address: dbRec.address,
      },
      classification: {
        result: dbRec.classificationResult,
        confidence: dbRec.confidence,
        calibrationQuality: dbRec.calibrationQuality,
        reagentHueRange: dbRec.reagentHueRange || "185° - 245°",
        observedHue: dbRec.observedHue || 214,
        observedSaturation: dbRec.observedSaturation || 0.8,
        observedValue: dbRec.observedValue || 0.7,
        analysisSummary: `Recorded by ${dbRec.operatorName} (${dbRec.operatorEmail})`,
        disclaimer: "Presumptive field-test result only. Laboratory confirmatory testing is required.",
      },
      calibrationData: {
        refRgb: [235, 235, 235],
        reactionRgb: dbRec.normalizedRgb || [29, 78, 216],
        normalizedRgb: dbRec.normalizedRgb || [29, 78, 216],
        hsv: [dbRec.observedHue || 214, dbRec.observedSaturation || 0.8, dbRec.observedValue || 0.7],
        brightness: 140,
        saturation: dbRec.observedSaturation || 0.8,
        sharpness: 18,
        quality: dbRec.calibrationQuality,
      },
      image: {
        data: dbRec.imageData,
        sha256: dbRec.imageSha256,
        width: 800,
        height: 600,
      },
      recordHash: dbRec.recordHash,
      signature: {
        algorithm: dbRec.signatureAlgorithm,
        value: dbRec.signatureValue,
        publicKeyFingerprint: dbRec.publicKeyFingerprint,
        signedAt: dbRec.timestamp,
      },
      integrityStatus: dbRec.integrityStatus,
      applicationVersion: dbRec.applicationVersion || "FieldTest-Companion-v1.0.0",
      isDemoRecord: false,
    };
    setDetailModalRecord(fullRec);
  };

  // Export CSV of all evidence
  const handleExportCsv = () => {
    const headers = [
      "Test ID",
      "Timestamp",
      "Officer Name",
      "Officer Email",
      "Officer ID",
      "Drug Kit Type",
      "Presumptive Result",
      "Confidence %",
      "Latitude",
      "Longitude",
      "Location Address",
      "Lab Dispatch Status",
      "Dispatch Slip Number",
      "Image SHA-256",
      "Record SHA-256",
    ];

    const rows = tests.map((t) => [
      t.id,
      t.timestamp,
      `"${t.operatorName}"`,
      t.operatorEmail,
      t.operatorId,
      `"${t.testType}"`,
      t.classificationResult,
      t.confidence,
      t.latitude,
      t.longitude,
      `"${t.address}"`,
      t.labDispatchStatus || "PENDING",
      t.dispatchSlipNumber || "",
      t.imageSha256,
      t.recordHash,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `NCB_Central_Evidence_Ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const total = tests.length;
  const positive = tests.filter((t) => t.classificationResult === "POSITIVE").length;
  const dispatched = tests.filter((t) => t.labDispatchStatus === "DISPATCHED_TO_CFSL").length;

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-7xl mx-auto">
      {/* Admin Top Header Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-700/40 shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950 border border-indigo-600 text-indigo-300 text-xs font-semibold mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            Supervisory Command & Evidence Vault • Narcotics Control Bureau
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white">
            Central Police Administration & Evidence Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
            Live surveillance and evidentiary registry monitoring field drug test operations,
            officer activities, GPS incident locations, and CFSL lab dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/30 transition-colors flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Download Master Ledger (CSV)
          </button>
        </div>
      </div>

      <DisclaimerBanner />

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Total Field Tests</span>
          <div className="text-2xl sm:text-3xl font-black text-white mt-1 font-mono">{total}</div>
          <span className="text-[10px] text-blue-400 mt-0.5 block">Central Database Records</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-red-800/60 bg-red-950/20">
          <span className="text-xs text-slate-400 font-medium">Presumptive Positives</span>
          <div className="text-2xl sm:text-3xl font-black text-red-400 mt-1 font-mono">{positive}</div>
          <span className="text-[10px] text-red-300 mt-0.5 block">
            {total ? ((positive / total) * 100).toFixed(0) : 0}% Detection Rate
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-purple-800/60 bg-purple-950/20">
          <span className="text-xs text-slate-400 font-medium">Dispatched to CFSL Lab</span>
          <div className="text-2xl sm:text-3xl font-black text-purple-400 mt-1 font-mono">{dispatched}</div>
          <span className="text-[10px] text-purple-300 mt-0.5 block">Chain of Custody Slips</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Active Officers</span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1 font-mono">
            {summary?.totalOfficers || 3}
          </div>
          <span className="text-[10px] text-emerald-400 mt-0.5 block">Registered Field Personnel</span>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/60 rounded-xl p-1 gap-1 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("ledger")}
          className={`flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors ${
            activeTab === "ledger"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Layers className="w-4 h-4" />
          Master Evidence Ledger & Photos ({tests.length})
        </button>

        <button
          onClick={() => setActiveTab("map")}
          className={`flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors ${
            activeTab === "map"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <MapPin className="w-4 h-4" />
          GPS Location Map Tracker
        </button>

        <button
          onClick={() => setActiveTab("officers")}
          className={`flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors ${
            activeTab === "officers"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          Officer Operations Monitor ({summary?.officerStats.length || 3})
        </button>

        <button
          onClick={() => setActiveTab("database")}
          className={`flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors ${
            activeTab === "database"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Database className="w-4 h-4 text-emerald-400" />
          SQL Database Explorer (SQLite)
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === "ledger" && (
        <EvidenceLedger
          tests={tests}
          onSelectTest={handleOpenDetailModal}
          onDispatchTest={(test) => setDispatchTestTarget(test)}
          onExportCsv={handleExportCsv}
        />
      )}

      {activeTab === "map" && (
        <GeoLocationMap
          tests={tests}
          onSelectTest={handleOpenDetailModal}
        />
      )}

      {activeTab === "officers" && (
        <OfficerMonitor
          officers={summary?.officerStats || []}
        />
      )}

      {activeTab === "database" && (
        <DatabaseInspector />
      )}

      {/* Lab Dispatch Modal */}
      {dispatchTestTarget && (
        <LabDispatchModal
          test={dispatchTestTarget}
          onClose={() => setDispatchTestTarget(null)}
          onSuccess={handleDispatchSuccess}
        />
      )}

      {/* Detail Forensic File Modal */}
      {detailModalRecord && (
        <RecordDetailModal
          record={detailModalRecord}
          onClose={() => setDetailModalRecord(null)}
          onVerify={(rec) => {
            setDetailModalRecord(null);
            onVerifyRecord(rec);
          }}
          onPrintReport={(rec) => {
            setDetailModalRecord(null);
            onPrintReport(rec);
          }}
        />
      )}
    </div>
  );
};

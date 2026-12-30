import React, { useEffect, useState } from "react";
import {
  Settings,
  User,
  KeyRound,
  Sliders,
  HardDrive,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Lock,
} from "lucide-react";
import type { OperatorProfile, TestRecord } from "../../types/testRecord";
import { getOrCreateDeviceKeyPair } from "../../services/crypto/signer";
import { DEFAULT_KIT_PROFILES } from "../../services/classification/config";

interface SettingsViewProps {
  operator: OperatorProfile;
  onUpdateOperator: (operator: OperatorProfile) => void;
  recordCount: number;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  operator,
  onUpdateOperator,
  recordCount,
  isDemoMode,
  onToggleDemoMode,
  onResetDemoData,
}) => {
  const [name, setName] = useState(operator.name);
  const [operatorId, setOperatorId] = useState(operator.operatorId);
  const [badgeNumber, setBadgeNumber] = useState(operator.badgeNumber);
  const [station, setStation] = useState(operator.station);
  const [isSaved, setIsSaved] = useState(false);

  // Crypto info
  const [keyFingerprint, setKeyFingerprint] = useState<string>("Loading...");
  const [cryptoAlgo, setCryptoAlgo] = useState<string>("ECDSA (P-256 / SHA-256)");

  useEffect(() => {
    getOrCreateDeviceKeyPair().then((kp) => {
      setKeyFingerprint(kp.publicKeyFingerprint);
    });
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateOperator({
      ...operator,
      name,
      operatorId,
      badgeNumber,
      station,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-400" />
          Settings & System Administration
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure operator identity, inspect cryptographic parameters, and review production-readiness roadmap.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 1. Operator Profile Settings */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <User className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-bold text-white">Authorized Officer Profile</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Operator ID</label>
              <input
                type="text"
                value={operatorId}
                onChange={(e) => setOperatorId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Full Name & Rank</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Badge / Collar ID</label>
              <input
                type="text"
                value={badgeNumber}
                onChange={(e) => setBadgeNumber(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Operating Station / Unit</label>
              <input
                type="text"
                value={station}
                onChange={(e) => setStation(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors shadow-md shadow-blue-600/30"
              >
                Save Profile
              </button>
              {isSaved && (
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
                </span>
              )}
            </div>
          </form>
        </div>

        {/* 2. Cryptographic Security Engine */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <KeyRound className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">Cryptographic Engine & Keys</h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-850 space-y-1">
              <div className="text-slate-400">Digital Signature Algorithm</div>
              <div className="font-mono text-slate-200 font-bold">{cryptoAlgo}</div>
              <div className="text-[10px] text-slate-500">NIST P-256 elliptic curve with SHA-256 digest</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-850 space-y-1">
              <div className="text-slate-400">Device Public Key Fingerprint</div>
              <div className="font-mono text-cyan-300 font-bold text-[11px] break-all">
                {keyFingerprint}
              </div>
              <div className="text-[10px] text-slate-500">SHA-256 fingerprint generated via Web Crypto API</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-850 space-y-1">
              <div className="text-slate-400">Evidence Integrity Hashing</div>
              <div className="font-mono text-slate-200 font-bold">SHA-256 (256-bit Secure Hash)</div>
              <div className="text-[10px] text-slate-500">Applied separately to binary images and canonical JSON</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Classification Calibration Thresholds */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">Classification Threshold Configuration</h2>
          </div>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-950 border border-amber-800 text-amber-400">
            Prototype Heuristic Models
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {DEFAULT_KIT_PROFILES.map((k) => (
            <div key={k.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 space-y-2 text-xs">
              <div className="font-bold text-slate-200 truncate">{k.name}</div>
              <div className="space-y-1 text-[11px] text-slate-400 font-mono">
                <div>Hue Range: <span className="text-blue-400">{k.expectedPositiveHueMin}° - {k.expectedPositiveHueMax}°</span></div>
                <div>Min Saturation: <span className="text-emerald-400">{(k.minSaturation * 100).toFixed(0)}%</span></div>
                <div>Target Reagent: <span className="text-slate-300 font-sans">{k.targetReagent}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Storage & Demo Utilities */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <HardDrive className="w-4 h-4 text-purple-400" />
          <h2 className="text-sm font-bold text-white">Storage Vault & Demo Mode</h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <div className="text-slate-200 font-semibold">Local Storage Allocation</div>
            <div className="text-slate-400 text-[11px] mt-0.5">
              Currently storing <strong className="text-white font-mono">{recordCount}</strong> test records locally
              in browser storage.
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleDemoMode}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                isDemoMode
                  ? "bg-amber-950/60 border-amber-500 text-amber-300"
                  : "bg-slate-800 text-slate-300 border-slate-700"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              {isDemoMode ? "Demo Mode Active" : "Enable Demo Mode"}
            </button>

            <button
              onClick={onResetDemoData}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Records
            </button>
          </div>
        </div>
      </div>

      {/* 5. Production Readiness & Legal Evidentiary Notes (Prompt Section 30) */}
      <div className="bg-slate-900/90 border border-blue-900/40 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <BookOpen className="w-4 h-4 text-blue-400" />
          <div>
            <h2 className="text-sm font-bold text-white">Production-Readiness Architecture Roadmap</h2>
            <p className="text-[11px] text-slate-400">
              Technical and legal requirements necessary before full deployment across state and central enforcement agencies.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-850 space-y-2">
            <div className="font-bold text-blue-300">1. Cryptographic Security & PKI</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
              <li>Integration with Government Public Key Infrastructure (e-Sign / CCA-certified digital certs).</li>
              <li>Hardware-backed cryptographic storage (Android KeyStore / iOS Secure Enclave / FIPS 140-2 HSM).</li>
              <li>Mutual TLS (mTLS) encrypted backend synchronization with central NCB server.</li>
            </ul>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-850 space-y-2">
            <div className="font-bold text-blue-300">2. Optical Calibration & Colorimetric Standards</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
              <li>Physical reference cards manufactured with standardized spectral reflectance (NIST traceable).</li>
              <li>Machine-learning classification models trained on multi-batch certified drug reagent spectra.</li>
              <li>Temperature & humidity compensation sensors for field ampule kinetics.</li>
            </ul>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-850 space-y-2">
            <div className="font-bold text-blue-300">3. Chain-of-Custody & Evidence Law Compliance</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
              <li>Compliance with Section 65B of Indian Evidence Act / BNSS for electronic record admissibility.</li>
              <li>Append-only write-once tamper logs with immutable cloud ledger anchoring.</li>
              <li>Physical barcode / QR-code label printing at seizure location for evidence pouches.</li>
            </ul>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-850 space-y-2">
            <div className="font-bold text-blue-300">4. Authentication & Role-Based Access Control</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
              <li>Single sign-on via National Informatics Centre (NIC) / Gov authentication gateways.</li>
              <li>Role-based controls: Field Operator, Verifying Officer, CFSL Lab Analyst, Court Liaison.</li>
              <li>Periodic biometric re-authentication during field seizure operations.</li>
            </ul>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 italic pt-1">
          * This prototype strictly adheres to transparency standards: all current classifications are presumptive heuristics
          and must not be construed as legally admissible final confirmatory analyses without central laboratory verification.
        </p>
      </div>
    </div>
  );
};

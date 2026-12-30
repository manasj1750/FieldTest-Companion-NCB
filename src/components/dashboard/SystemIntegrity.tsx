import React from "react";
import { CheckCircle2, Shield, Camera, MapPin, KeyRound, HardDrive } from "lucide-react";

export const SystemIntegrity: React.FC = () => {
  const subsystems = [
    {
      title: "Digital Record Integrity",
      status: "Operational",
      desc: "Cryptographic hash chaining active",
      icon: Shield,
      ok: true,
    },
    {
      title: "Camera Subsystem",
      status: "Ready",
      desc: "WebRTC MediaStream + Framing HUD",
      icon: Camera,
      ok: true,
    },
    {
      title: "GPS Geolocation",
      status: "Available",
      desc: "Single-point coordinate capture",
      icon: MapPin,
      ok: true,
    },
    {
      title: "Cryptographic Engine",
      status: "Operational",
      desc: "Web Crypto SHA-256 + ECDSA P-256",
      icon: KeyRound,
      ok: true,
    },
    {
      title: "Local Storage Vault",
      status: "Operational",
      desc: "Offline-first persistent records",
      icon: HardDrive,
      ok: true,
    },
  ];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-400" />
            System Diagnostic & Integrity
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Field hardware and cryptographic subsystem status
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          OPERATIONAL
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
        {subsystems.map((sub, idx) => {
          const Icon = sub.icon;
          return (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 rounded-lg bg-slate-950/60 border border-slate-850"
            >
              <div className="p-2 rounded-md bg-blue-950/50 border border-blue-800/40 text-blue-400">
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200 truncate">
                    {sub.title}
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 ml-1" />
                </div>
                <p className="text-[11px] text-emerald-400 font-mono mt-0.5 font-medium">
                  {sub.status}
                </p>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">
                  {sub.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

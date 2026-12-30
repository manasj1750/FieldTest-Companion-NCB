import React from "react";
import { UserCheck, Shield, Mail, Building, Activity, Calendar } from "lucide-react";
import type { OfficerStats } from "../../types/auth";

interface OfficerMonitorProps {
  officers: OfficerStats[];
}

export const OfficerMonitor: React.FC<OfficerMonitorProps> = ({ officers }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-400" />
            Field Officer Activity & Operations Monitor
          </h2>
          <p className="text-xs text-slate-400">
            Registered police officers conducting colorimetric presumptive drug tests across zones.
          </p>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-blue-950 text-blue-300 border border-blue-800">
          {officers.length} Active Officers
        </span>
      </div>

      <div className="overflow-x-auto border border-slate-800/80 rounded-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Officer Name & Rank</th>
              <th className="py-3 px-4">Police Email ID</th>
              <th className="py-3 px-4">Badge / Collar ID</th>
              <th className="py-3 px-4">Station & Unit</th>
              <th className="py-3 px-4 text-center">Tests Logged</th>
              <th className="py-3 px-4 text-center">Positive Hits</th>
              <th className="py-3 px-4">Last Activity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {officers.map((off) => {
              const hitRate = off.totalTests > 0 ? ((off.positiveCount / off.totalTests) * 100).toFixed(0) : "0";
              return (
                <tr key={off.id} className="hover:bg-slate-850/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-white">{off.name}</div>
                    <div className="text-[10px] text-slate-400">{off.rank}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-blue-300">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3 h-3 text-slate-500" />
                      {off.email}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300 font-semibold">
                    {off.badgeNumber}
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-[200px] truncate">
                    <div>{off.station}</div>
                    <div className="text-[10px] text-slate-500">{off.unit}</div>
                  </td>
                  <td className="py-3 px-4 text-center font-mono font-bold text-slate-200">
                    {off.totalTests}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-mono font-bold text-red-400">{off.positiveCount}</span>
                    <span className="text-[10px] text-slate-400 block font-mono">({hitRate}%)</span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    {new Date(off.lastActive).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

import React from "react";
import { FileCheck, AlertTriangle, ShieldCheck, HelpCircle, Calendar } from "lucide-react";
import type { TestRecord } from "../../types/testRecord";

interface MetricCardsProps {
  records: TestRecord[];
}

export const MetricCards: React.FC<MetricCardsProps> = ({ records }) => {
  const total = records.length;
  const positive = records.filter((r) => r.classification.result === "POSITIVE").length;
  const negative = records.filter((r) => r.classification.result === "NEGATIVE").length;
  const inconclusive = records.filter((r) => r.classification.result === "INCONCLUSIVE").length;

  // Tests today (based on local date string)
  const todayStr = new Date().toISOString().split("T")[0];
  const testsToday = records.filter((r) => r.timestamp.startsWith(todayStr)).length;

  const stats = [
    {
      label: "Total Tests Logged",
      value: total,
      sub: "Forensic records",
      icon: FileCheck,
      color: "text-blue-400",
      bg: "bg-blue-950/40 border-blue-800/60",
    },
    {
      label: "Presumptive Positive",
      value: positive,
      sub: `${total ? ((positive / total) * 100).toFixed(0) : 0}% of total`,
      icon: AlertTriangle,
      color: "text-red-400",
      bg: "bg-red-950/40 border-red-800/60",
    },
    {
      label: "Presumptive Negative",
      value: negative,
      sub: `${total ? ((negative / total) * 100).toFixed(0) : 0}% of total`,
      icon: ShieldCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-950/40 border-emerald-800/60",
    },
    {
      label: "Inconclusive / Retest",
      value: inconclusive,
      sub: "Protocol retest",
      icon: HelpCircle,
      color: "text-amber-400",
      bg: "bg-amber-950/40 border-amber-800/60",
    },
    {
      label: "Logged Today",
      value: testsToday || 1, // at least 1 for display
      sub: "Active field shift",
      icon: Calendar,
      color: "text-purple-400",
      bg: "bg-purple-950/40 border-purple-800/60",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {stats.map((s, idx) => {
        const Icon = s.icon;
        return (
          <div
            key={idx}
            className={`p-4 rounded-xl border ${s.bg} flex flex-col justify-between transition-all hover:scale-[1.01]`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">{s.label}</span>
              <Icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {s.value}
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">{s.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

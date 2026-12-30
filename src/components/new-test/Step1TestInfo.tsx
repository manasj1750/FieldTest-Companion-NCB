import React, { useState } from "react";
import { User, Tag, FileText, ChevronRight, Hash, FlaskConical } from "lucide-react";
import { DEFAULT_KIT_PROFILES } from "../../services/classification/config";
import type { KitProfile, OperatorProfile } from "../../types/testRecord";

export interface Step1FormData {
  operatorId: string;
  operatorName: string;
  kitProfile: KitProfile;
  kitBatchNumber: string;
  sampleReference: string;
  notes: string;
}

interface Step1Props {
  initialData?: Partial<Step1FormData>;
  operator: OperatorProfile;
  onNext: (data: Step1FormData) => void;
  onCancel: () => void;
}

export const Step1TestInfo: React.FC<Step1Props> = ({
  initialData,
  operator,
  onNext,
  onCancel,
}) => {
  const [operatorId, setOperatorId] = useState(initialData?.operatorId || operator.operatorId);
  const [operatorName, setOperatorName] = useState(initialData?.operatorName || operator.name);
  const [selectedKitId, setSelectedKitId] = useState(
    initialData?.kitProfile?.id || DEFAULT_KIT_PROFILES[0].id
  );
  const [kitBatchNumber, setKitBatchNumber] = useState(
    initialData?.kitBatchNumber || `EXP-2026-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [sampleReference, setSampleReference] = useState(
    initialData?.sampleReference || `SMP-FLD-${new Date().toISOString().slice(5, 10).replace("-", "")}-${Math.floor(10 + Math.random() * 90)}`
  );
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedKit = DEFAULT_KIT_PROFILES.find((k) => k.id === selectedKitId) || DEFAULT_KIT_PROFILES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!operatorId.trim()) newErrors.operatorId = "Operator ID is required";
    if (!operatorName.trim()) newErrors.operatorName = "Operator Name is required";
    if (!kitBatchNumber.trim()) newErrors.kitBatchNumber = "Kit Batch Number is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onNext({
      operatorId: operatorId.trim(),
      operatorName: operatorName.trim(),
      kitProfile: selectedKit,
      kitBatchNumber: kitBatchNumber.trim(),
      sampleReference: sampleReference.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-blue-400" />
            Step 1: Test & Specimen Information
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Specify the test kit, authorized field operator, and specimen chain-of-custody tags.
          </p>
        </div>

        {/* Operator Profile Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Authorized Operator ID <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={operatorId}
                onChange={(e) => setOperatorId(e.target.value)}
                placeholder="e.g. NCB-OP-104"
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            {errors.operatorId && <p className="text-red-400 text-[11px] mt-1">{errors.operatorId}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Operator Full Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={operatorName}
              onChange={(e) => setOperatorName(e.target.value)}
              placeholder="e.g. Insp. R. Verma"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            />
            {errors.operatorName && <p className="text-red-400 text-[11px] mt-1">{errors.operatorName}</p>}
          </div>
        </div>

        {/* Test Kit Profile Selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Colorimetric Test Kit Profile <span className="text-red-400">*</span>
          </label>
          <div className="space-y-2">
            {DEFAULT_KIT_PROFILES.map((kit) => (
              <label
                key={kit.id}
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedKitId === kit.id
                    ? "bg-blue-950/40 border-blue-500/70 shadow-md shadow-blue-950/60"
                    : "bg-slate-950/60 border-slate-800/80 hover:bg-slate-900"
                }`}
              >
                <input
                  type="radio"
                  name="kitProfile"
                  value={kit.id}
                  checked={selectedKitId === kit.id}
                  onChange={() => setSelectedKitId(kit.id)}
                  className="mt-1 text-blue-500 focus:ring-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-bold text-white">{kit.name}</span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                      {kit.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{kit.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Batch & Reference Numbers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Kit Lot / Batch Number <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Hash className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={kitBatchNumber}
                onChange={(e) => setKitBatchNumber(e.target.value)}
                placeholder="e.g. EXP-2026-9281"
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
            {errors.kitBatchNumber && <p className="text-red-400 text-[11px] mt-1">{errors.kitBatchNumber}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Sample / Reference ID (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Tag className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={sampleReference}
                onChange={(e) => setSampleReference(e.target.value)}
                placeholder="e.g. SMP-NDLS-0918-01"
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Field Notes / Chain of Custody Context
          </label>
          <div className="relative">
            <div className="absolute top-2.5 left-3 pointer-events-none text-slate-500">
              <FileText className="w-4 h-4" />
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="e.g. Intercepted cargo package from Terminal 3. Physical seal intact prior to field test."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-semibold border border-slate-700 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/30 transition-colors"
        >
          Continue to Camera Capture
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};

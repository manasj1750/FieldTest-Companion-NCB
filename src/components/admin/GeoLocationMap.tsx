import React, { useState } from "react";
import {
  MapPin,
  Eye,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  AlertTriangle,
  Layers,
  X,
  Navigation,
} from "lucide-react";
import type { DbTestRecord } from "../../types/auth";
import { StatusBadge } from "../common/StatusBadge";

interface GeoLocationMapProps {
  tests: DbTestRecord[];
  onSelectTest: (test: DbTestRecord) => void;
}

export const GeoLocationMap: React.FC<GeoLocationMapProps> = ({ tests, onSelectTest }) => {
  const [selectedPin, setSelectedPin] = useState<DbTestRecord | null>(tests[0] || null);

  // Map bounding coordinates for Indian subcontinent preview
  // Lat: ~8°N to ~36°N, Lon: ~68°E to ~97°E
  const minLat = 8.0;
  const maxLat = 35.0;
  const minLon = 68.0;
  const maxLon = 92.0;

  function toSvgCoords(lat: number, lon: number) {
    const x = ((lon - minLon) / (maxLon - minLon)) * 100;
    // Invert y because SVG y goes downwards
    const y = 100 - ((lat - minLat) / (maxLat - minLat)) * 100;
    return {
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y)),
    };
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/80">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-400" />
            National Field Test Geographic Tracker
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time GPS coordinate mapping of all presumptive drug tests across zonal stations.
          </p>
        </div>

        {/* Map Legend */}
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-red-400">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
            Positive
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Negative
          </span>
          <span className="flex items-center gap-1 text-amber-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            Inconclusive
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* SVG Geographic Canvas */}
        <div className="lg:col-span-8 relative bg-slate-950 p-4 min-h-[380px] sm:min-h-[460px] flex items-center justify-center overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-850">
          {/* Radar Grid Backdrop */}
          <svg
            className="w-full h-full max-h-[460px] select-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {/* Grid lines */}
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#1e293b" strokeWidth="0.4" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />

            {/* Stylized national radar zones */}
            <circle cx="50" cy="50" r="30" fill="none" stroke="#1e3a8a" strokeWidth="0.3" strokeDasharray="1,1" />
            <circle cx="50" cy="50" r="45" fill="none" stroke="#1e3a8a" strokeWidth="0.3" strokeDasharray="1,1" />

            {/* Region outlines placeholder */}
            <path
              d="M 35 15 L 55 12 L 65 25 L 75 35 L 70 50 L 58 75 L 45 92 L 40 70 L 30 55 L 25 35 Z"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="0.6"
              opacity="0.5"
            />

            {/* Pins */}
            {tests.map((t) => {
              const coords = toSvgCoords(t.latitude, t.longitude);
              const isSelected = selectedPin?.id === t.id;
              const isPos = t.classificationResult === "POSITIVE";
              const isNeg = t.classificationResult === "NEGATIVE";
              const pinColor = isPos ? "#ef4444" : isNeg ? "#10b981" : "#f59e0b";

              return (
                <g
                  key={t.id}
                  className="cursor-pointer transition-transform hover:scale-125"
                  onClick={() => setSelectedPin(t)}
                >
                  {/* Ping pulse for positives */}
                  {isPos && (
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r={isSelected ? 4 : 2.5}
                      fill={pinColor}
                      opacity="0.3"
                      className="animate-ping"
                    />
                  )}
                  {/* Outer ring */}
                  <circle
                    cx={coords.x}
                    cy={coords.y}
                    r={isSelected ? 3.5 : 2}
                    fill={pinColor}
                    stroke="#ffffff"
                    strokeWidth={isSelected ? "0.6" : "0.3"}
                  />
                </g>
              );
            })}
          </svg>

          {/* Compass & Scale overlay */}
          <div className="absolute top-3 left-3 bg-slate-900/80 px-2 py-1 rounded text-[10px] font-mono text-slate-400 border border-slate-800">
            GRID: 8°N - 35°N | 68°E - 92°E
          </div>
          <div className="absolute bottom-3 left-3 text-[10px] font-mono text-slate-500">
            TOTAL PINS: {tests.length} INCIDENTS
          </div>
        </div>

        {/* Selected Incident Inspector Card */}
        <div className="lg:col-span-4 p-4 sm:p-5 bg-slate-900/90 flex flex-col justify-between space-y-4">
          {selectedPin ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-400">
                    {selectedPin.id}
                  </span>
                  <p className="text-[11px] text-slate-400">GPS Linked Record</p>
                </div>
                <StatusBadge type="result" value={selectedPin.classificationResult} size="sm" />
              </div>

              {/* Checked Specimen Photo */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400 block">
                  Checked Specimen Photo:
                </span>
                <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-black aspect-[4/3]">
                  <img
                    src={selectedPin.imageData}
                    alt={selectedPin.id}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 text-[10px] font-mono text-white border border-slate-800">
                    Hue: {selectedPin.observedHue}° ({selectedPin.confidence}% Conf)
                  </div>
                </div>
              </div>

              {/* Officer & Location Details */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-850 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <User className="w-3.5 h-3.5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-200">
                      {selectedPin.operatorName}
                    </span>
                    <span className="block text-[11px] font-mono text-slate-400">
                      {selectedPin.operatorEmail} ({selectedPin.operatorId})
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-300">{selectedPin.address}</span>
                    <span className="block text-[10px] font-mono text-slate-500">
                      {selectedPin.latitude.toFixed(6)}°N, {selectedPin.longitude.toFixed(6)}°E
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{new Date(selectedPin.timestamp).toLocaleString()}</span>
                </div>

                <div className="pt-1 border-t border-slate-850 flex justify-between text-[11px]">
                  <span className="text-slate-400">Target Reagent:</span>
                  <span className="font-medium text-slate-200 truncate max-w-[160px]">
                    {selectedPin.testType}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-500 text-xs">
              Select a location pin on the map to inspect field details.
            </div>
          )}

          {selectedPin && (
            <button
              onClick={() => onSelectTest(selectedPin)}
              className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              Open Complete Forensic File
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

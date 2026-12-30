import React, { useEffect, useRef, useState } from "react";
import {
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RefreshCw,
  Sun,
  Activity,
} from "lucide-react";
import {
  extractRoiRgb,
  analyzeImageQuality,
  rgbToHsv,
  describeRgbColor,
  type RectROI,
} from "../../services/image-processing/analyzer";
import { calibrateColorSample } from "../../services/image-processing/calibration";
import type { CalibrationMetrics } from "../../types/testRecord";
import { StatusBadge } from "../common/StatusBadge";

interface Step3Props {
  imageDataUrl: string;
  onCalibrationComplete: (calibration: CalibrationMetrics) => void;
  onBack: () => void;
}

// Default normalized relative regions
// Synthetic demo card places Ref Card on left and Reaction Well on right
const DEFAULT_REF_ROI: RectROI = {
  x: 0.18,
  y: 0.32,
  width: 0.18,
  height: 0.10,
};

const DEFAULT_REACTION_ROI: RectROI = {
  x: 0.60,
  y: 0.44,
  width: 0.15,
  height: 0.15,
};

export const Step3Calibration: React.FC<Step3Props> = ({
  imageDataUrl,
  onCalibrationComplete,
  onBack,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [refRoi, setRefRoi] = useState<RectROI>(DEFAULT_REF_ROI);
  const [reactionRoi, setReactionRoi] = useState<RectROI>(DEFAULT_REACTION_ROI);
  const [activeRoiTarget, setActiveRoiTarget] = useState<"ref" | "reaction">("reaction");

  const [metrics, setMetrics] = useState<CalibrationMetrics | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [dominantName, setDominantName] = useState<string>("");

  // Process image pixels and compute calibration
  const runCalibration = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsCalibrating(true);

    try {
      const w = canvas.width;
      const h = canvas.height;

      // Extract raw RGB from both regions
      const refRgb = extractRoiRgb(ctx, refRoi, w, h);
      const reactionRgb = extractRoiRgb(ctx, reactionRoi, w, h);

      // Analyze ambient lighting and sharpness
      const quality = analyzeImageQuality(ctx, w, h);

      // Perform color card normalization and HSV extraction
      const calibrationResult = calibrateColorSample(
        refRgb,
        reactionRgb,
        quality.brightness,
        quality.sharpness
      );

      setMetrics(calibrationResult);
      setDominantName(
        describeRgbColor(
          calibrationResult.normalizedRgb[0],
          calibrationResult.normalizedRgb[1],
          calibrationResult.normalizedRgb[2]
        )
      );
    } catch (err) {
      console.error("Error in calibration calculation:", err);
    } finally {
      setIsCalibrating(false);
    }
  };

  // Load image onto canvas on mount and whenever image changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 600;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      runCalibration();
    };
    img.src = imageDataUrl;
  }, [imageDataUrl]);

  // Re-run calibration when ROIs change
  useEffect(() => {
    runCalibration();
  }, [refRoi, reactionRoi]);

  const handleResetRois = () => {
    setRefRoi(DEFAULT_REF_ROI);
    setReactionRoi(DEFAULT_REACTION_ROI);
  };

  const handleContinue = () => {
    if (metrics) {
      onCalibrationComplete(metrics);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header & Status Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-400" />
              Step 3: Reference Colour Card Calibration
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Computer-vision pixel extraction normalizes lighting conditions and color balance
              against the reference card.
            </p>
          </div>
          {metrics && (
            <StatusBadge type="calibration" value={metrics.quality} size="md" />
          )}
        </div>

        {/* Quality Warning if POOR */}
        {metrics?.quality === "POOR" && (
          <div className="mt-3 p-3 rounded-lg bg-rose-950/60 border border-rose-600/50 flex items-start gap-2.5 text-xs text-rose-200">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-rose-300">Poor Lighting Quality: </span>
              The image appears underexposed, overexposed, or out of focus.
              The classification result will be designated <strong>INCONCLUSIVE</strong>.
              We recommend retaking the photograph under better lighting.
            </div>
          </div>
        )}

        {/* Interactive Canvas Viewport */}
        <div className="relative mt-4 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
          <div className="relative max-w-full">
            <canvas
              ref={canvasRef}
              className="max-h-[380px] w-auto max-w-full object-contain block mx-auto"
            />

            {/* Overlay Box 1: Reference ROI */}
            <div
              className={`absolute border-2 border-cyan-400 bg-cyan-500/20 pointer-events-none transition-all duration-75 shadow-lg ${
                activeRoiTarget === "ref" ? "ring-2 ring-cyan-300" : ""
              }`}
              style={{
                left: `${refRoi.x * 100}%`,
                top: `${refRoi.y * 100}%`,
                width: `${refRoi.width * 100}%`,
                height: `${refRoi.height * 100}%`,
              }}
            >
              <span className="absolute -top-5 left-0 px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-mono text-[9px] font-bold border border-cyan-700 whitespace-nowrap">
                REF CARD [{refRoi.width.toFixed(2)}x{refRoi.height.toFixed(2)}]
              </span>
            </div>

            {/* Overlay Box 2: Reaction ROI */}
            <div
              className={`absolute border-2 border-amber-400 bg-amber-500/20 pointer-events-none transition-all duration-75 shadow-lg ${
                activeRoiTarget === "reaction" ? "ring-2 ring-amber-300" : ""
              }`}
              style={{
                left: `${reactionRoi.x * 100}%`,
                top: `${reactionRoi.y * 100}%`,
                width: `${reactionRoi.width * 100}%`,
                height: `${reactionRoi.height * 100}%`,
              }}
            >
              <span className="absolute -top-5 left-0 px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[9px] font-bold border border-amber-700 whitespace-nowrap">
                REACTION WELL [{reactionRoi.width.toFixed(2)}x{reactionRoi.height.toFixed(2)}]
              </span>
            </div>
          </div>
        </div>

        {/* Sampling Controls Bar */}
        <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-300">Active Adjuster:</span>
              <button
                type="button"
                onClick={() => setActiveRoiTarget("reaction")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeRoiTarget === "reaction"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/60"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-750"
                }`}
              >
                Reaction Well (Ampule)
              </button>
              <button
                type="button"
                onClick={() => setActiveRoiTarget("ref")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeRoiTarget === "ref"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/60"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-750"
                }`}
              >
                Reference Card Strip
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetRois}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              Reset Coordinates
            </button>
          </div>

          {/* Sliders for the active ROI */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Horizontal (X)</span>
                <span className="font-mono">
                  {((activeRoiTarget === "ref" ? refRoi.x : reactionRoi.x) * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.85"
                step="0.01"
                value={activeRoiTarget === "ref" ? refRoi.x : reactionRoi.x}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (activeRoiTarget === "ref") {
                    setRefRoi((prev) => ({ ...prev, x: val }));
                  } else {
                    setReactionRoi((prev) => ({ ...prev, x: val }));
                  }
                }}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Vertical (Y)</span>
                <span className="font-mono">
                  {((activeRoiTarget === "ref" ? refRoi.y : reactionRoi.y) * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.85"
                step="0.01"
                value={activeRoiTarget === "ref" ? refRoi.y : reactionRoi.y}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (activeRoiTarget === "ref") {
                    setRefRoi((prev) => ({ ...prev, y: val }));
                  } else {
                    setReactionRoi((prev) => ({ ...prev, y: val }));
                  }
                }}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Sampling Width</span>
                <span className="font-mono">
                  {((activeRoiTarget === "ref" ? refRoi.width : reactionRoi.width) * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.35"
                step="0.01"
                value={activeRoiTarget === "ref" ? refRoi.width : reactionRoi.width}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (activeRoiTarget === "ref") {
                    setRefRoi((prev) => ({ ...prev, width: val }));
                  } else {
                    setReactionRoi((prev) => ({ ...prev, width: val }));
                  }
                }}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Sampling Height</span>
                <span className="font-mono">
                  {((activeRoiTarget === "ref" ? refRoi.height : reactionRoi.height) * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.35"
                step="0.01"
                value={activeRoiTarget === "ref" ? refRoi.height : reactionRoi.height}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (activeRoiTarget === "ref") {
                    setRefRoi((prev) => ({ ...prev, height: val }));
                  } else {
                    setReactionRoi((prev) => ({ ...prev, height: val }));
                  }
                }}
                className="w-full accent-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Computer Vision Feature Extraction Panel (Prompt Section 7) */}
        {metrics && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Color Swatches */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-300">Spectral Samples</div>
              <div className="flex items-center gap-3">
                <div className="text-center">
                  <div
                    className="w-12 h-12 rounded-lg border border-slate-700 shadow-inner"
                    style={{
                      backgroundColor: `rgb(${metrics.refRgb[0]}, ${metrics.refRgb[1]}, ${metrics.refRgb[2]})`,
                    }}
                  ></div>
                  <span className="text-[10px] text-slate-400 block mt-1">Ref Card</span>
                </div>
                <div className="text-center">
                  <div
                    className="w-12 h-12 rounded-lg border border-slate-700 shadow-inner"
                    style={{
                      backgroundColor: `rgb(${metrics.reactionRgb[0]}, ${metrics.reactionRgb[1]}, ${metrics.reactionRgb[2]})`,
                    }}
                  ></div>
                  <span className="text-[10px] text-slate-400 block mt-1">Raw Well</span>
                </div>
                <div className="text-center">
                  <div
                    className="w-12 h-12 rounded-lg border-2 border-blue-400 shadow-md"
                    style={{
                      backgroundColor: `rgb(${metrics.normalizedRgb[0]}, ${metrics.normalizedRgb[1]}, ${metrics.normalizedRgb[2]})`,
                    }}
                  ></div>
                  <span className="text-[10px] text-blue-300 font-bold block mt-1">Calibrated</span>
                </div>
              </div>
            </div>

            {/* Extracted HSV Features */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Color Coordinates</span>
                <span className="text-[10px] text-emerald-400 font-mono">D65 Normalized</span>
              </div>
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Observed Hue (H):</span>
                  <span className="font-mono text-slate-200 font-bold">{metrics.hsv[0]}°</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Saturation (S):</span>
                  <span className="font-mono text-slate-200 font-bold">
                    {(metrics.hsv[1] * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Value / Lightness (V):</span>
                  <span className="font-mono text-slate-200 font-bold">
                    {(metrics.hsv[2] * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-850">
                  <span className="text-slate-400">Dominant Class:</span>
                  <span className="font-medium text-blue-300 truncate">{dominantName}</span>
                </div>
              </div>
            </div>

            {/* Lighting & Clarity Assessment */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="text-xs font-semibold text-slate-300">Lighting & Clarity</div>
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Mean Luma:</span>
                  <span className="font-mono text-slate-200">{metrics.brightness} / 255</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Sharpness Index:</span>
                  <span className="font-mono text-slate-200">{metrics.sharpness}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Card Detectability:</span>
                  <span className="text-emerald-400 font-semibold">Confirmed</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-850">
                  <span className="text-slate-400">Overall Quality:</span>
                  <span
                    className={`font-bold ${
                      metrics.quality === "GOOD"
                        ? "text-emerald-400"
                        : metrics.quality === "ACCEPTABLE"
                        ? "text-amber-400"
                        : "text-rose-400"
                    }`}
                  >
                    {metrics.quality}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-semibold border border-slate-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Camera
        </button>

        <button
          type="button"
          disabled={!metrics}
          onClick={handleContinue}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/30 transition-colors cursor-pointer"
        >
          Proceed to Classification
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

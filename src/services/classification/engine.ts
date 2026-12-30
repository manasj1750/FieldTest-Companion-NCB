import type { CalibrationMetrics, ClassificationOutput, KitProfile } from "../../types/testRecord";
import { STATUTORY_DISCLAIMER } from "./config";
import { describeRgbColor } from "../image-processing/analyzer";

/**
 * Heuristic Presumptive Classification Engine
 * Evaluates normalized color coordinates against configurable kit thresholds.
 *
 * NOTE: This is a prototype algorithm for hackathon demonstration.
 * In a real production deployment, this would be backed by calibrated spectrophotometric
 * models trained on extensive certified batch datasets.
 */
export function classifyTestReaction(
  calibration: CalibrationMetrics,
  kit: KitProfile
): ClassificationOutput {
  const [h, s, v] = calibration.hsv;
  const [r, g, b] = calibration.normalizedRgb;
  const colorName = describeRgbColor(r, g, b);

  // If calibration quality is POOR, result must be INCONCLUSIVE
  if (calibration.quality === "POOR") {
    return {
      result: "INCONCLUSIVE",
      confidence: 50.0,
      calibrationQuality: calibration.quality,
      reagentHueRange: `${kit.expectedPositiveHueMin}° - ${kit.expectedPositiveHueMax}°`,
      observedHue: h,
      observedSaturation: s,
      observedValue: v,
      analysisSummary:
        "Lighting or focus calibration is POOR. Color features cannot be reliably differentiated. Field protocol requires retaking the test photograph under controlled lighting or sending sample directly for laboratory confirmation.",
      disclaimer: STATUTORY_DISCLAIMER,
    };
  }

  // Check if observed Hue falls within kit's expected positive range
  const isHueInRange = h >= kit.expectedPositiveHueMin && h <= kit.expectedPositiveHueMax;
  const isSaturationSufficient = s >= kit.minSaturation;
  const isValueSufficient = v >= kit.minValue;

  // Case 1: POSITIVE Reaction Match
  if (isHueInRange && isSaturationSufficient && isValueSufficient) {
    // Confidence calculation: closeness to median expected hue + saturation strength
    const hueCenter = (kit.expectedPositiveHueMin + kit.expectedPositiveHueMax) / 2;
    const hueSpan = (kit.expectedPositiveHueMax - kit.expectedPositiveHueMin) / 2;
    const hueDiff = Math.abs(h - hueCenter);
    const hueScore = Math.max(0, 1 - hueDiff / hueSpan); // 0 to 1

    const baseConfidence = 88.0 + hueScore * 7.5 + Math.min(1, s) * 3.5;
    const qualityPenalty = calibration.quality === "ACCEPTABLE" ? 3.0 : 0;
    const finalConfidence = Math.min(98.5, Math.max(82.0, baseConfidence - qualityPenalty));

    return {
      result: "POSITIVE",
      confidence: Number(finalConfidence.toFixed(1)),
      calibrationQuality: calibration.quality,
      reagentHueRange: `${kit.expectedPositiveHueMin}° - ${kit.expectedPositiveHueMax}°`,
      observedHue: h,
      observedSaturation: s,
      observedValue: v,
      analysisSummary: `Presumptive color shift detected (${colorName}, Hue: ${h}°, Sat: ${(s * 100).toFixed(0)}%). Normalized coordinates correspond to the reference threshold for ${kit.name}.`,
      disclaimer: STATUTORY_DISCLAIMER,
    };
  }

  // Case 2: NEGATIVE (Clear solvent baseline / no significant chromatic reaction)
  // Low saturation (< 0.20) or hue far away with normal clear baseline
  const isBaselineSolvent = s < 0.20 || (v > 0.65 && s < 0.22);
  if (isBaselineSolvent) {
    const negConfidence = 89.0 + (1 - s) * 6.5;
    const qualityPenalty = calibration.quality === "ACCEPTABLE" ? 2.5 : 0;
    const finalConfidence = Math.min(97.0, Math.max(80.0, negConfidence - qualityPenalty));

    return {
      result: "NEGATIVE",
      confidence: Number(finalConfidence.toFixed(1)),
      calibrationQuality: calibration.quality,
      reagentHueRange: `${kit.expectedPositiveHueMin}° - ${kit.expectedPositiveHueMax}°`,
      observedHue: h,
      observedSaturation: s,
      observedValue: v,
      analysisSummary: `No significant colorimetric reaction observed (${colorName}, Hue: ${h}°, Sat: ${(s * 100).toFixed(0)}%). Reaction well remains within unreacted solvent baseline.`,
      disclaimer: STATUTORY_DISCLAIMER,
    };
  }

  // Case 3: INCONCLUSIVE (Ambiguous hue, intermediate saturation, or atypical tint)
  return {
    result: "INCONCLUSIVE",
    confidence: 62.0,
    calibrationQuality: calibration.quality,
    reagentHueRange: `${kit.expectedPositiveHueMin}° - ${kit.expectedPositiveHueMax}°`,
    observedHue: h,
    observedSaturation: s,
    observedValue: v,
    analysisSummary: `Ambiguous reaction pattern observed (${colorName}, Hue: ${h}°, Sat: ${(s * 100).toFixed(0)}%). The chromatic shift does not decisively match either the positive criteria or the negative baseline.`,
    disclaimer: STATUTORY_DISCLAIMER,
  };
}

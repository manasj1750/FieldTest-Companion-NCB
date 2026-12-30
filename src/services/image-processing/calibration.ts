import { rgbToHsv } from "./analyzer";
import type { CalibrationMetrics, CalibrationQuality } from "../../types/testRecord";

// Target standard reference white patch values under ideal D65 illumination
const STANDARD_REF_WHITE = [235, 235, 235];

/**
 * Normalizes test reaction colors using the reference color card patch.
 * Corrects for ambient color temperature (e.g. tungsten yellow cast, outdoor blue cast)
 * and ambient illumination levels.
 */
export function calibrateColorSample(
  refRgb: [number, number, number],
  reactionRgb: [number, number, number],
  brightness: number,
  sharpness: number
): CalibrationMetrics {
  // Prevent division by zero
  const safeRefR = Math.max(15, refRgb[0]);
  const safeRefG = Math.max(15, refRgb[1]);
  const safeRefB = Math.max(15, refRgb[2]);

  // Calibration scale multipliers
  const scaleR = Math.min(2.5, Math.max(0.4, STANDARD_REF_WHITE[0] / safeRefR));
  const scaleG = Math.min(2.5, Math.max(0.4, STANDARD_REF_WHITE[1] / safeRefG));
  const scaleB = Math.min(2.5, Math.max(0.4, STANDARD_REF_WHITE[2] / safeRefB));

  // Normalized Reaction RGB
  const normR = Math.round(Math.min(255, Math.max(0, reactionRgb[0] * scaleR)));
  const normG = Math.round(Math.min(255, Math.max(0, reactionRgb[1] * scaleG)));
  const normB = Math.round(Math.min(255, Math.max(0, reactionRgb[2] * scaleB)));
  const normalizedRgb: [number, number, number] = [normR, normG, normB];

  // Convert to HSV
  const hsv = rgbToHsv(normR, normG, normB);
  const saturation = hsv[1];

  // Determine calibration quality
  let quality: CalibrationQuality = "GOOD";

  const isLightingExtreme = brightness < 45 || brightness > 225;
  const isSlightlyOff = brightness < 65 || brightness > 210 || sharpness < 8;
  const colorCastDelta = Math.max(
    Math.abs(scaleR - scaleG),
    Math.abs(scaleG - scaleB),
    Math.abs(scaleR - scaleB)
  );

  if (isLightingExtreme || colorCastDelta > 1.2 || sharpness < 5) {
    quality = "POOR";
  } else if (isSlightlyOff || colorCastDelta > 0.6) {
    quality = "ACCEPTABLE";
  } else {
    quality = "GOOD";
  }

  return {
    refRgb,
    reactionRgb,
    normalizedRgb,
    hsv,
    brightness,
    saturation,
    sharpness,
    quality,
  };
}

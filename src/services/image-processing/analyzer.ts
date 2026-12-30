/**
 * Image Processing & Computer Vision Utility
 * Performs pixel sampling, color space conversion, and image quality metrics.
 */

export interface RectROI {
  x: number; // 0 to 1 relative to width
  y: number; // 0 to 1 relative to height
  width: number;
  height: number;
}

/**
 * Converts RGB [0-255, 0-255, 0-255] to HSV:
 * H: 0 - 360 degrees
 * S: 0 - 1
 * V: 0 - 1
 */
export function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const diff = max - min;

  let h = 0;
  if (diff === 0) {
    h = 0;
  } else if (max === rn) {
    h = (60 * ((gn - bn) / diff) + 360) % 360;
  } else if (max === gn) {
    h = (60 * ((bn - rn) / diff) + 120) % 360;
  } else {
    h = (60 * ((rn - gn) / diff) + 240) % 360;
  }

  const s = max === 0 ? 0 : diff / max;
  const v = max;

  return [Math.round(h), Number(s.toFixed(3)), Number(v.toFixed(3))];
}

/**
 * Converts RGB values to a descriptive human-readable color name.
 */
export function describeRgbColor(r: number, g: number, b: number): string {
  const [h, s, v] = rgbToHsv(r, g, b);
  if (v < 0.15) return "Very Dark / Black";
  if (v > 0.85 && s < 0.15) return "White / Translucent";
  if (s < 0.18) return "Neutral Gray";

  if (h >= 345 || h < 15) return "Red / Crimson";
  if (h >= 15 && h < 45) return "Orange / Amber";
  if (h >= 45 && h < 70) return "Yellow / Gold";
  if (h >= 70 && h < 165) return "Green / Olive";
  if (h >= 165 && h < 200) return "Cyan / Turquoise";
  if (h >= 200 && h < 260) return "Deep Blue / Cobalt";
  if (h >= 260 && h < 315) return "Violet / Purple";
  return "Magenta / Pink";
}

/**
 * Extracts average RGB values within a relative ROI from an image or canvas.
 */
export function extractRoiRgb(
  ctx: CanvasRenderingContext2D,
  roi: RectROI,
  canvasWidth: number,
  canvasHeight: number
): [number, number, number] {
  const x = Math.max(0, Math.min(canvasWidth - 1, Math.floor(roi.x * canvasWidth)));
  const y = Math.max(0, Math.min(canvasHeight - 1, Math.floor(roi.y * canvasHeight)));
  const w = Math.max(1, Math.min(canvasWidth - x, Math.floor(roi.width * canvasWidth)));
  const h = Math.max(1, Math.min(canvasHeight - y, Math.floor(roi.height * canvasHeight)));

  const imgData = ctx.getImageData(x, y, w, h);
  const data = imgData.data;

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  const pixelCount = data.length / 4;

  for (let i = 0; i < data.length; i += 4) {
    sumR += data[i];
    sumG += data[i + 1];
    sumB += data[i + 2];
  }

  return [
    Math.round(sumR / pixelCount),
    Math.round(sumG / pixelCount),
    Math.round(sumB / pixelCount),
  ];
}

/**
 * Evaluates image quality (overall brightness, contrast, blur/sharpness metric).
 */
export function analyzeImageQuality(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): {
  brightness: number;
  contrast: number;
  sharpness: number;
  isTooDark: boolean;
  isOverexposed: boolean;
  isBlurry: boolean;
  feedback: string[];
} {
  // Sample downscaled grid for performance
  const step = 4;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  let totalLuma = 0;
  let sampleCount = 0;
  const lumas: number[] = [];

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const idx = (y * width + x) * 4;
      // Perceived luminance (ITU-R BT.709)
      const luma = 0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2];
      totalLuma += luma;
      lumas.push(luma);
      sampleCount++;
    }
  }

  const avgBrightness = totalLuma / (sampleCount || 1);

  // Calculate contrast (std dev of luminance)
  let varianceSum = 0;
  for (const luma of lumas) {
    varianceSum += Math.pow(luma - avgBrightness, 2);
  }
  const contrast = Math.sqrt(varianceSum / (sampleCount || 1));

  // Sharpness approximation: horizontal & vertical gradient differences
  let laplacianSum = 0;
  let edgeSamples = 0;
  for (let y = step; y < height - step; y += step * 2) {
    for (let x = step; x < width - step; x += step * 2) {
      const idx = (y * width + x) * 4;
      const idxLeft = (y * width + (x - step)) * 4;
      const idxRight = (y * width + (x + step)) * 4;
      const idxUp = ((y - step) * width + x) * 4;
      const idxDown = ((y + step) * width + x) * 4;

      const center = data[idx + 1]; // Use green channel
      const grad = Math.abs(4 * center - data[idxLeft + 1] - data[idxRight + 1] - data[idxUp + 1] - data[idxDown + 1]);
      laplacianSum += grad;
      edgeSamples++;
    }
  }
  const sharpness = Math.round((laplacianSum / (edgeSamples || 1)) * 10) / 10;

  const isTooDark = avgBrightness < 50;
  const isOverexposed = avgBrightness > 215;
  const isBlurry = sharpness < 6;

  const feedback: string[] = [];
  if (isTooDark) feedback.push("Low ambient light detected. Use flashlight or reposition.");
  if (isOverexposed) feedback.push("Excessive glare or reflection detected. Adjust angle.");
  if (isBlurry) feedback.push("Image may lack focus. Hold steady and retake.");
  if (feedback.length === 0) feedback.push("Optimal illumination and focus.");

  return {
    brightness: Math.round(avgBrightness),
    contrast: Math.round(contrast),
    sharpness,
    isTooDark,
    isOverexposed,
    isBlurry,
    feedback,
  };
}

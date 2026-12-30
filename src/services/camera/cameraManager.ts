/**
 * Camera Stream and Synthetic Demo Image Generator
 */

export interface CameraState {
  stream: MediaStream | null;
  error: string | null;
  permission: "prompt" | "granted" | "denied" | "unavailable";
}

/**
 * Requests video stream with environment camera preference.
 */
export async function startCameraStream(
  videoElement: HTMLVideoElement
): Promise<{ stream: MediaStream; error: null } | { stream: null; error: string }> {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return { stream: null, error: "Camera API not supported by browser." };
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    });

    videoElement.srcObject = stream;
    await videoElement.play();
    return { stream, error: null };
  } catch (err: any) {
    console.error("Camera access error:", err);
    let message = "Unable to access camera.";
    if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
      message = "Camera permission was denied. You can still use Demo Images.";
    } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
      message = "No camera found on this device. You can use Demo Images.";
    }
    return { stream: null, error: message };
  }
}

/**
 * Stops an active MediaStream.
 */
export function stopCameraStream(stream: MediaStream | null): void {
  if (!stream) return;
  stream.getTracks().forEach((track) => track.stop());
}

/**
 * Captures current frame from video element to high-res Base64 image.
 */
export function captureVideoFrame(videoElement: HTMLVideoElement): {
  dataUrl: string;
  width: number;
  height: number;
} {
  const canvas = document.createElement("canvas");
  canvas.width = videoElement.videoWidth || 800;
  canvas.height = videoElement.videoHeight || 600;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
  }

  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.92),
    width: canvas.width,
    height: canvas.height,
  };
}

/**
 * Generates synthetic realistic test cards for demo mode.
 * Contains both standard reference calibration strip and reaction well.
 */
export function generateSyntheticDemoImage(
  variant: "positive-a" | "positive-b" | "negative" | "inconclusive" | "underexposed"
): string {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;

  // Background laboratory work surface (neutral slate gray with subtle texture)
  ctx.fillStyle = "#E2E8F0";
  ctx.fillRect(0, 0, 800, 600);

  // Field test pouch/kit background
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillRect(80, 50, 640, 500);
  ctx.shadowColor = "transparent";

  // Kit Header
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(80, 50, 640, 56);

  ctx.fillStyle = "#F8FAFC";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("NARCOTICS CONTROL BUREAU — FIELD TEST UNIT", 105, 84);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "12px monospace";
  ctx.fillText("SPECIMEN ASSAY CARRIER | REF-STD-REV4", 450, 84);

  // Reference Color Strip (Left Side)
  ctx.fillStyle = "#F1F5F9";
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 2;
  ctx.strokeRect(120, 140, 200, 350);
  ctx.fillRect(120, 140, 200, 350);

  ctx.fillStyle = "#1E293B";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("CALIBRATION CARD", 145, 170);

  // Ref Patches:
  // 1. Reference White (D65 calibrated target)
  ctx.fillStyle = "#F3F4F6";
  ctx.fillRect(145, 195, 150, 50);
  ctx.strokeRect(145, 195, 150, 50);
  ctx.fillStyle = "#475569";
  ctx.font = "10px monospace";
  ctx.fillText("REF WHITE (90%)", 155, 225);

  // 2. 18% Neutral Gray
  ctx.fillStyle = "#78716C";
  ctx.fillRect(145, 260, 150, 50);
  ctx.strokeRect(145, 260, 150, 50);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("18% NEUTRAL GRAY", 155, 290);

  // 3. Reference Black
  ctx.fillStyle = "#1C1917";
  ctx.fillRect(145, 325, 150, 50);
  ctx.strokeRect(145, 325, 150, 50);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("REF BLACK (3%)", 155, 355);

  // 4. Baseline Reference Tint
  ctx.fillStyle = "#38BDF8";
  ctx.fillRect(145, 390, 150, 50);
  ctx.strokeRect(145, 390, 150, 50);
  ctx.fillStyle = "#0F172A";
  ctx.fillText("SPECTRAL CYAN REF", 155, 420);

  // Reaction Well (Right Side)
  ctx.strokeStyle = "#CBD5E1";
  ctx.fillStyle = "#F8FAFC";
  ctx.strokeRect(400, 140, 280, 350);
  ctx.fillRect(400, 140, 280, 350);

  ctx.fillStyle = "#1E293B";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("REACTION WELL / AMPULE", 440, 170);

  // Reaction Ampule Outline
  ctx.beginPath();
  ctx.arc(540, 310, 85, 0, Math.PI * 2);
  ctx.strokeStyle = "#94A3B8";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Reaction Well Color based on variant
  let reactionColor = "#E2E8F0";
  let labelText = "Clear Unreacted Baseline";

  if (variant === "positive-a") {
    // Deep Cobalt Blue (Hue ~212°)
    reactionColor = "#1D4ED8";
    labelText = "Reaction: Deep Cobalt Blue";
  } else if (variant === "positive-b") {
    // Deep Violet / Purple (Hue ~285°)
    reactionColor = "#7E22CE";
    labelText = "Reaction: Deep Purple/Violet";
  } else if (variant === "negative") {
    // Very faint unreacted reagent / pale solvent (Hue ~45°, very low sat)
    reactionColor = "#FEF3C7";
    labelText = "Reaction: Unreacted Solvent (Pale)";
  } else if (variant === "inconclusive") {
    // Murky murky brownish-gray
    reactionColor = "#857365";
    labelText = "Reaction: Ambiguous Turbid Precipitate";
  } else if (variant === "underexposed") {
    reactionColor = "#122850";
    labelText = "Reaction: Low Ambient Illumination";
  }

  // Draw Reaction Liquid Gradient
  const grad = ctx.createRadialGradient(520, 290, 10, 540, 310, 85);
  grad.addColorStop(0, reactionColor);
  grad.addColorStop(1, reactionColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(540, 310, 82, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#334155";
  ctx.font = "11px monospace";
  ctx.fillText(labelText, 430, 435);

  ctx.fillStyle = "#64748B";
  ctx.font = "10px sans-serif";
  ctx.fillText("BATCH: EXP-2026-9281 | TAMPER SEAL: INTACT", 415, 465);

  // If underexposed variant, apply darkening filter over entire canvas
  if (variant === "underexposed") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
    ctx.fillRect(0, 0, 800, 600);
  }

  return canvas.toDataURL("image/jpeg", 0.95);
}

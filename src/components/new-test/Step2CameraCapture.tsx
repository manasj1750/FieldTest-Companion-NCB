import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  RotateCcw,
  Sparkles,
  Upload,
  AlertTriangle,
  Sun,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Focus,
  Download,
  ExternalLink,
  Moon,
} from "lucide-react";
import {
  startCameraStream,
  stopCameraStream,
  captureVideoFrame,
  generateSyntheticDemoImage,
} from "../../services/camera/cameraManager";
import { analyzeImageQuality } from "../../services/image-processing/analyzer";

interface Step2Props {
  onCaptureComplete: (imageDataUrl: string) => void;
  onBack: () => void;
}

export const Step2CameraCapture: React.FC<Step2Props> = ({
  onCaptureComplete,
  onBack,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [qualityFeedback, setQualityFeedback] = useState<string[]>([]);
  const [qualityStats, setQualityStats] = useState<{
    brightness: number;
    sharpness: number;
  } | null>(null);

  // Initialize camera on mount
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    async function initCamera() {
      if (videoRef.current) {
        const res = await startCameraStream(videoRef.current);
        if (res.stream) {
          activeStream = res.stream;
          setStream(res.stream);
          setIsCameraActive(true);
          setCameraError(null);
        } else {
          setCameraError(res.error);
          setIsCameraActive(false);
        }
      }
    }
    initCamera();

    return () => {
      stopCameraStream(activeStream);
    };
  }, []);

  // Capture frame from active video
  const handleCapture = () => {
    if (!videoRef.current) return;
    const { dataUrl, width, height } = captureVideoFrame(videoRef.current);
    evaluateImageQuality(dataUrl, width, height);
    setCapturedImage(dataUrl);
    stopCameraStream(stream);
    setStream(null);
    setIsCameraActive(false);
  };

  // Retake photo
  const handleRetake = async () => {
    setCapturedImage(null);
    setQualityStats(null);
    setQualityFeedback([]);
    if (videoRef.current) {
      const res = await startCameraStream(videoRef.current);
      if (res.stream) {
        setStream(res.stream);
        setIsCameraActive(true);
      }
    }
  };

  // Select a synthetic demo image
  const handleSelectDemo = (
    variant: "positive-a" | "positive-b" | "negative" | "inconclusive" | "underexposed"
  ) => {
    const dataUrl = generateSyntheticDemoImage(variant);
    stopCameraStream(stream);
    setStream(null);
    setIsCameraActive(false);
    evaluateImageQuality(dataUrl, 800, 600);
    setCapturedImage(dataUrl);
  };

  // Custom image upload fallback
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      stopCameraStream(stream);
      setStream(null);
      setIsCameraActive(false);
      evaluateImageQuality(dataUrl, 800, 600);
      setCapturedImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // Run image diagnostics on captured frame
  const evaluateImageQuality = (dataUrl: string, w: number, h: number) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, w, h);
        const analysis = analyzeImageQuality(ctx, w, h);
        setQualityFeedback(analysis.feedback);
        setQualityStats({
          brightness: analysis.brightness,
          sharpness: analysis.sharpness,
        });
      }
    };
    img.src = dataUrl;
  };

  const handleContinue = () => {
    if (capturedImage) {
      onCaptureComplete(capturedImage);
    }
  };

  const sampleFiles = [
    { name: "1_Positive_Substance_A_CobaltBlue.png", label: "Positive A (Blue)", variant: "positive-a" as const },
    { name: "2_Positive_Substance_B_MarquisViolet.png", label: "Positive B (Violet)", variant: "positive-b" as const },
    { name: "3_Negative_Control_SolventBaseline.png", label: "Negative Control", variant: "negative" as const },
    { name: "4_Inconclusive_Murky_Precipitate.png", label: "Inconclusive Sample", variant: "inconclusive" as const },
    { name: "5_Poor_Lighting_Underexposed.png", label: "Low Light (Poor)", variant: "underexposed" as const },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Instructions */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-blue-400" />
              Step 2: Camera Capture & Alignment
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Position both the <strong>Test Reaction Ampule</strong> and the{" "}
              <strong>Reference Calibration Card</strong> within the viewfinder guides.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                isCameraActive
                  ? "bg-emerald-950 text-emerald-400 border border-emerald-700"
                  : "bg-slate-800 text-slate-400 border border-slate-700"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isCameraActive ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                }`}
              ></span>
              {isCameraActive ? "Camera Live" : "Camera Idle"}
            </span>
          </div>
        </div>

        {/* Viewfinder Frame Container */}
        <div className="relative mt-4 bg-black rounded-xl overflow-hidden aspect-[4/3] max-h-[460px] flex items-center justify-center border-2 border-slate-800 shadow-2xl">
          {/* Live Video Preview */}
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${capturedImage ? "hidden" : "block"}`}
          />

          {/* Captured Image Preview */}
          {capturedImage && (
            <img
              src={capturedImage}
              alt="Captured Field Test"
              className="w-full h-full object-contain bg-slate-950"
            />
          )}

          {/* If camera error / permission denied and no captured image */}
          {!capturedImage && !isCameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                <Camera className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-200">
                {cameraError || "Camera is inactive."}
              </p>
              <p className="text-xs text-slate-400 max-w-md">
                You can grant camera permissions or use high-fidelity synthetic demo test images
                specifically provided for hackathon evaluation.
              </p>
            </div>
          )}

          {/* Optical Framing Reticle Overlay (Active when camera is live) */}
          {!capturedImage && isCameraActive && (
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
              {/* Top Guide Text */}
              <div className="self-center bg-slate-950/80 backdrop-blur-sm border border-blue-500/60 px-3 py-1.5 rounded-full text-center shadow-lg">
                <p className="text-[11px] sm:text-xs font-bold text-blue-300 tracking-wide uppercase flex items-center gap-1.5">
                  <Focus className="w-3.5 h-3.5 text-blue-400" />
                  Place Test + Reference Colour Card Inside Frame
                </p>
              </div>

              {/* Center Framing Split Boxes */}
              <div className="grid grid-cols-2 gap-4 my-auto h-3/5">
                {/* Reference Card Zone */}
                <div className="border-2 border-dashed border-cyan-400/80 rounded-lg flex flex-col items-center justify-center bg-cyan-950/15 p-2">
                  <span className="text-[10px] sm:text-xs font-mono font-bold text-cyan-300 uppercase px-2 py-0.5 rounded bg-slate-900/80">
                    1. REF CALIBRATION CARD
                  </span>
                  <span className="text-[9px] text-cyan-200/80 text-center mt-1 hidden sm:block">
                    Align white/gray reference strip
                  </span>
                </div>

                {/* Reaction Well Zone */}
                <div className="border-2 border-dashed border-amber-400/80 rounded-lg flex flex-col items-center justify-center bg-amber-950/15 p-2">
                  <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-300 uppercase px-2 py-0.5 rounded bg-slate-900/80">
                    2. REACTION AMPOULE
                  </span>
                  <span className="text-[9px] text-amber-200/80 text-center mt-1 hidden sm:block">
                    Align color reaction well
                  </span>
                </div>
              </div>

              {/* Bottom Guidance Alert */}
              <div className="self-center bg-slate-950/80 backdrop-blur-sm border border-slate-700 px-3 py-1 rounded-md text-[10px] text-slate-300 flex items-center gap-2">
                <Sun className="w-3 h-3 text-amber-400" />
                Avoid direct shadow or heavy reflective glare
              </div>
            </div>
          )}

          {/* Captured Watermark Badge */}
          {capturedImage && (
            <div className="absolute top-3 right-3 bg-emerald-950/90 border border-emerald-500/60 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-xs text-emerald-300 font-semibold shadow-lg">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Frame Captured
            </div>
          )}
        </div>

        {/* Quality Diagnostic Readout (If captured) */}
        {capturedImage && qualityStats && (
          <div className="mt-3 p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-slate-400">Brightness: </span>
                <span className="font-mono text-slate-200 font-semibold">
                  {qualityStats.brightness} / 255
                </span>
              </div>
              <div>
                <span className="text-slate-400">Sharpness Metric: </span>
                <span className="font-mono text-slate-200 font-semibold">
                  {qualityStats.sharpness}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-slate-300">
              {qualityFeedback.map((fb, idx) => (
                <span key={idx} className="flex items-center gap-1 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  {fb}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Controls for Active Camera vs Captured */}
        <div className="mt-4 flex items-center justify-center gap-3">
          {capturedImage ? (
            <button
              onClick={handleRetake}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold border border-slate-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Photo
            </button>
          ) : isCameraActive ? (
            <button
              onClick={handleCapture}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 hover:bg-red-500 active:bg-red-700 text-white text-sm font-bold shadow-lg shadow-red-600/30 transition-transform active:scale-95"
            >
              <Camera className="w-5 h-5" />
              Capture Image
            </button>
          ) : (
            <button
              onClick={handleRetake}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              <Camera className="w-4 h-4" />
              Retry Camera
            </button>
          )}
        </div>
      </div>

      {/* Demo Mode / Judge Fallback Controls & Standalone Test Card Files */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs sm:text-sm font-bold text-amber-300">
              Test Card Library & Synthetic Demo Presets
            </h3>
          </div>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-950 border border-amber-800 text-amber-400 font-semibold">
            5 Test Images Available
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Click any calibrated sample card below to test immediately, or download PNG files to display
          on your phone / screen and point your webcam at them:
        </p>

        {/* 5 Preset Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleSelectDemo("positive-a")}
            className="p-2.5 rounded-lg bg-blue-950/40 hover:bg-blue-900/50 border border-blue-700/50 text-left transition-all hover:scale-[1.02]"
          >
            <div className="w-3 h-3 rounded-full bg-blue-500 mb-1.5 shadow-sm shadow-blue-500"></div>
            <div className="text-xs font-bold text-blue-200">Substance A</div>
            <div className="text-[10px] text-slate-400">Positive (Cobalt Blue)</div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectDemo("positive-b")}
            className="p-2.5 rounded-lg bg-purple-950/40 hover:bg-purple-900/50 border border-purple-700/50 text-left transition-all hover:scale-[1.02]"
          >
            <div className="w-3 h-3 rounded-full bg-purple-500 mb-1.5 shadow-sm shadow-purple-500"></div>
            <div className="text-xs font-bold text-purple-200">Substance B</div>
            <div className="text-[10px] text-slate-400">Positive (Violet)</div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectDemo("negative")}
            className="p-2.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-700/50 text-left transition-all hover:scale-[1.02]"
          >
            <div className="w-3 h-3 rounded-full bg-emerald-500 mb-1.5 shadow-sm shadow-emerald-500"></div>
            <div className="text-xs font-bold text-emerald-200">Negative Control</div>
            <div className="text-[10px] text-slate-400">Clear solvent baseline</div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectDemo("inconclusive")}
            className="p-2.5 rounded-lg bg-amber-950/40 hover:bg-amber-900/50 border border-amber-700/50 text-left transition-all hover:scale-[1.02]"
          >
            <div className="w-3 h-3 rounded-full bg-amber-500 mb-1.5 shadow-sm shadow-amber-500"></div>
            <div className="text-xs font-bold text-amber-200">Inconclusive</div>
            <div className="text-[10px] text-slate-400">Turbid precipitate</div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectDemo("underexposed")}
            className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-700 text-left transition-all hover:scale-[1.02]"
          >
            <div className="w-3 h-3 rounded-full bg-slate-600 mb-1.5"></div>
            <div className="text-xs font-bold text-slate-300">Poor Lighting</div>
            <div className="text-[10px] text-slate-400">Underexposed card</div>
          </button>
        </div>

        {/* Download Standalone Test Cards & Upload Section */}
        <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Downloadable PNG Test Cards:</span>
            <div className="flex flex-wrap gap-1.5">
              {sampleFiles.map((s, idx) => (
                <a
                  key={idx}
                  href={`/test-cards/${s.name}`}
                  download={s.name}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-blue-300 font-mono flex items-center gap-1 border border-slate-700 transition-colors"
                  title={`Download ${s.name}`}
                >
                  <Download className="w-3 h-3" />
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white cursor-pointer font-semibold transition-colors shadow-sm">
            <Upload className="w-3.5 h-3.5" />
            Upload Test Photo
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-semibold border border-slate-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Step 1
        </button>

        <button
          type="button"
          disabled={!capturedImage}
          onClick={handleContinue}
          className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all ${
            capturedImage
              ? "bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-blue-600/30 cursor-pointer"
              : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
          }`}
        >
          Continue to Color Calibration
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

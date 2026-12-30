export type ClassificationResult = "POSITIVE" | "NEGATIVE" | "INCONCLUSIVE";
export type CalibrationQuality = "GOOD" | "ACCEPTABLE" | "POOR";
export type IntegrityStatus = "VERIFIED" | "FAILED" | "NOT_VERIFIED";

export interface GeoLocation {
  latitude: number;
  longitude: number;
  accuracy: number; // in meters
  address?: string;
  isSimulated?: boolean;
}

export interface CalibrationMetrics {
  refRgb: [number, number, number];
  reactionRgb: [number, number, number];
  normalizedRgb: [number, number, number];
  hsv: [number, number, number];
  brightness: number; // 0 - 255
  saturation: number; // 0 - 1
  sharpness: number; // estimated laplacian variance proxy
  quality: CalibrationQuality;
}

export interface ClassificationOutput {
  result: ClassificationResult;
  confidence: number; // percentage, e.g. 94.2
  calibrationQuality: CalibrationQuality;
  reagentHueRange: string;
  observedHue: number;
  observedSaturation: number;
  observedValue: number;
  analysisSummary: string;
  disclaimer: string;
}

export interface DigitalSignature {
  algorithm: string; // e.g. "ECDSA (P-256 / SHA-256)"
  value: string; // Base64 signature
  publicKeyFingerprint: string; // SHA-256 of SPKI public key in hex
  signedAt: string;
}

export interface TestRecord {
  id: string; // FT-2026-XXXXXX
  operatorId: string;
  operatorName: string;
  testType: string;
  kitBatchNumber: string;
  sampleReference?: string;
  timestamp: string; // ISO 8601
  notes?: string;

  location: GeoLocation;
  classification: ClassificationOutput;
  calibrationData: CalibrationMetrics;

  image: {
    data: string; // Base64 data URL
    sha256: string;
    width: number;
    height: number;
  };

  recordHash: string; // SHA-256 of canonical JSON
  signature: DigitalSignature;
  integrityStatus: IntegrityStatus;

  applicationVersion: string;
  isDemoRecord: boolean;
}

export interface KitProfile {
  id: string;
  name: string;
  description: string;
  expectedPositiveHueMin: number;
  expectedPositiveHueMax: number;
  minSaturation: number;
  minValue: number;
  targetReagent: string;
  category: string;
}

export interface OperatorProfile {
  operatorId: string;
  name: string;
  badgeNumber: string;
  unit: string;
  station: string;
}

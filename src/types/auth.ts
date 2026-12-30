export type UserRole = "officer" | "admin";

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  badgeNumber: string;
  rank: string;
  unit: string;
  station: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthState {
  user: UserAccount | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface OfficerStats {
  id: string;
  name: string;
  email: string;
  badgeNumber: string;
  rank: string;
  station: string;
  unit: string;
  totalTests: number;
  positiveCount: number;
  lastActive: string;
}

export interface AdminSummary {
  totalTests: number;
  positive: number;
  negative: number;
  inconclusive: number;
  dispatchedToLab: number;
  totalOfficers: number;
  officerStats: OfficerStats[];
}

export interface DbTestRecord {
  id: string;
  operatorId: string;
  operatorEmail: string;
  operatorName: string;
  testType: string;
  kitBatchNumber: string;
  sampleReference?: string;
  timestamp: string;
  notes?: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  address: string;
  classificationResult: "POSITIVE" | "NEGATIVE" | "INCONCLUSIVE";
  confidence: number;
  calibrationQuality: "GOOD" | "ACCEPTABLE" | "POOR";
  reagentHueRange?: string;
  observedHue?: number;
  observedSaturation?: number;
  observedValue?: number;
  normalizedRgb?: [number, number, number];
  imageData: string;
  imageSha256: string;
  recordHash: string;
  signatureAlgorithm: string;
  signatureValue: string;
  publicKeyFingerprint: string;
  integrityStatus: "VERIFIED" | "FAILED" | "NOT_VERIFIED";
  labDispatchStatus?: "PENDING_LOCAL_REVIEW" | "DISPATCHED_TO_CFSL" | "ARCHIVED_NEGATIVE";
  dispatchSlipNumber?: string;
  dispatchedAt?: string;
  dispatchedBy?: string;
  applicationVersion?: string;
  uploadedAt?: string;
}

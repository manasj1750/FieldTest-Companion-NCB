import type { UserAccount, AdminSummary, DbTestRecord } from "../../types/auth";
import type { TestRecord } from "../../types/testRecord";

export function getApiBase(): string {
  if (typeof window !== "undefined") {
    const custom = localStorage.getItem("ncb_api_endpoint");
    if (custom) return custom.replace(/\/$/, "");
  }
  return "/api";
}

export function setCustomApiEndpoint(url: string) {
  if (typeof window !== "undefined") {
    if (!url || url.trim() === "") {
      localStorage.removeItem("ncb_api_endpoint");
    } else {
      localStorage.setItem("ncb_api_endpoint", url.trim());
    }
  }
}

export async function loginApi(email: string, password: string): Promise<{ user: UserAccount; token: string }> {
  const base = getApiBase();
  const res = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Authentication failed" }));
    throw new Error(err.error || "Login failed");
  }
  return res.json();
}

export async function registerApi(userData: {
  email: string;
  password: string;
  name: string;
  badgeNumber: string;
  rank?: string;
  unit?: string;
  station?: string;
}): Promise<{ user: UserAccount; token: string }> {
  const base = getApiBase();
  const res = await fetch(`${base}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Registration failed" }));
    throw new Error(err.error || "Registration failed");
  }
  return res.json();
}

export async function fetchAllDbTests(filters?: {
  operatorEmail?: string;
  result?: string;
  search?: string;
}): Promise<DbTestRecord[]> {
  try {
    const base = getApiBase();
    const params = new URLSearchParams();
    if (filters?.operatorEmail) params.append("operatorEmail", filters.operatorEmail);
    if (filters?.result) params.append("result", filters.result);
    if (filters?.search) params.append("search", filters.search);

    const res = await fetch(`${base}/tests?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`Failed to load tests: ${res.statusText}`);
    }
    return res.json();
  } catch (err) {
    console.warn("Backend API not reachable, using local storage records:", err);
    return [];
  }
}

/**
 * Automatically uploads a completed field test record to the central police database.
 */
export async function uploadTestRecordToDb(record: TestRecord, userEmail?: string): Promise<DbTestRecord> {
  const payload: Partial<DbTestRecord> = {
    id: record.id,
    operatorId: record.operatorId,
    operatorEmail: userEmail || `${record.operatorId.toLowerCase()}@police.gov.in`,
    operatorName: record.operatorName,
    testType: record.testType,
    kitBatchNumber: record.kitBatchNumber,
    sampleReference: record.sampleReference,
    timestamp: record.timestamp,
    notes: record.notes,
    latitude: record.location.latitude,
    longitude: record.location.longitude,
    accuracy: record.location.accuracy || 10,
    address: record.location.address || "Field Location",
    classificationResult: record.classification.result,
    confidence: record.classification.confidence,
    calibrationQuality: record.classification.calibrationQuality,
    reagentHueRange: record.classification.reagentHueRange,
    observedHue: record.classification.observedHue,
    observedSaturation: record.classification.observedSaturation,
    observedValue: record.classification.observedValue,
    normalizedRgb: record.calibrationData.normalizedRgb,
    imageData: record.image.data,
    imageSha256: record.image.sha256,
    recordHash: record.recordHash,
    signatureAlgorithm: record.signature.algorithm,
    signatureValue: record.signature.value,
    publicKeyFingerprint: record.signature.publicKeyFingerprint,
    integrityStatus: record.integrityStatus,
    applicationVersion: record.applicationVersion,
    labDispatchStatus: record.classification.result === "POSITIVE" ? "PENDING_LOCAL_REVIEW" : "ARCHIVED_NEGATIVE",
  };

  const base = getApiBase();
  const res = await fetch(`${base}/tests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Upload failed" }));
    throw new Error(err.error || "Failed to upload test to central database");
  }

  const data = await res.json();
  return data.record;
}

export async function fetchAdminSummaryApi(): Promise<AdminSummary> {
  const base = getApiBase();
  const res = await fetch(`${base}/admin/stats`);
  if (!res.ok) {
    throw new Error("Failed to load admin summary statistics");
  }
  return res.json();
}

export async function dispatchToCfslApi(testId: string, trackingSlip: string, dispatchedBy: string): Promise<DbTestRecord> {
  const base = getApiBase();
  const res = await fetch(`${base}/admin/dispatch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ testId, trackingSlip, dispatchedBy }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Dispatch failed" }));
    throw new Error(err.error || "Failed to dispatch specimen");
  }
  const data = await res.json();
  return data.record;
}

export interface DbOverview {
  dbEngine: string;
  dbPath: string;
  dbFileSizeKb: number;
  journalMode: string;
  foreignKeys: string;
  tables: Array<{
    tableName: string;
    rowCount: number;
    columns: Array<{
      name: string;
      type: string;
      primaryKey: boolean;
      notNull: boolean;
    }>;
  }>;
}

export async function fetchDatabaseOverviewApi(): Promise<DbOverview> {
  const base = getApiBase();
  const res = await fetch(`${base}/db/overview`);
  if (!res.ok) {
    throw new Error("Failed to load database overview");
  }
  return res.json();
}

export async function executeSqlQueryApi(sql: string): Promise<{
  type: string;
  rowCount?: number;
  rows?: Record<string, any>[];
  status?: string;
}> {
  const base = getApiBase();
  const res = await fetch(`${base}/db/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sql }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "SQL query execution failed" }));
    throw new Error(err.error || "Query failed");
  }
  return res.json();
}


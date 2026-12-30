/**
 * Cryptographic Hashing Service
 * Implements deterministic SHA-256 hashing using the standard Web Crypto API (crypto.subtle).
 */

/**
 * Computes SHA-256 hash of an ArrayBuffer or Uint8Array and returns hex string.
 */
export async function sha256Buffer(buffer: ArrayBuffer | Uint8Array): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer as any);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Computes SHA-256 hash of a UTF-8 string.
 */
export async function sha256String(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  return sha256Buffer(data);
}

/**
 * Computes SHA-256 hash of a Base64 data URL (e.g. data:image/png;base64,...).
 * Decodes the base64 payload to exact binary bytes before hashing to ensure
 * true binary image fidelity.
 */
export async function hashImageBase64(base64DataUrl: string): Promise<string> {
  try {
    const base64Content = base64DataUrl.includes(",")
      ? base64DataUrl.split(",")[1]
      : base64DataUrl;
    const binaryString = atob(base64Content);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return sha256Buffer(bytes);
  } catch (error) {
    console.error("Error hashing image base64, falling back to string hash:", error);
    return sha256String(base64DataUrl);
  }
}

/**
 * Deterministically sorts all object keys recursively.
 * Guarantees that canonical JSON representations are invariant across
 * field insertion orders.
 */
function sortKeys(obj: any): any {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(sortKeys);
  }
  const sortedKeys = Object.keys(obj).sort();
  const result: Record<string, any> = {};
  for (const key of sortedKeys) {
    result[key] = sortKeys(obj[key]);
  }
  return result;
}

/**
 * Extracts the canonical payload of a TestRecord for hashing and signing.
 * Excludes volatile metadata (recordHash, signature, integrityStatus).
 */
export function extractCanonicalPayload(record: any): any {
  const {
    recordHash,
    signature,
    integrityStatus,
    ...canonicalPayload
  } = record;
  return canonicalPayload;
}

/**
 * Produces canonical deterministic JSON string from a test record.
 */
export function getCanonicalRecordJson(record: any): string {
  const payload = extractCanonicalPayload(record);
  const sorted = sortKeys(payload);
  return JSON.stringify(sorted);
}

/**
 * Calculates SHA-256 hash of a test record's canonical representation.
 */
export async function hashCanonicalRecord(record: any): Promise<string> {
  const canonicalJson = getCanonicalRecordJson(record);
  return sha256String(canonicalJson);
}

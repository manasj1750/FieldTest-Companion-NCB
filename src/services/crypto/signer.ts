import { sha256String, hashCanonicalRecord, hashImageBase64 } from "./hasher";
import type { DigitalSignature, TestRecord } from "../../types/testRecord";

const KEY_STORAGE_PREFIX = "fieldtest_crypto_ecdsa_key";
const ALGORITHM_NAME = "ECDSA";
const NAMED_CURVE = "P-256";
const HASH_NAME = "SHA-256";

interface KeyPairWrapper {
  privateKey: CryptoKey;
  publicKey: CryptoKey;
  publicKeyFingerprint: string;
  publicKeyJwk: JsonWebKey;
}

let cachedKeyPair: KeyPairWrapper | null = null;

/**
 * Initializes or retrieves the local device ECDSA P-256 keypair.
 * Stores exported JWKs in localStorage so the identity remains consistent.
 */
export async function getOrCreateDeviceKeyPair(): Promise<KeyPairWrapper> {
  if (cachedKeyPair) {
    return cachedKeyPair;
  }

  const storedPriv = localStorage.getItem(`${KEY_STORAGE_PREFIX}_priv`);
  const storedPub = localStorage.getItem(`${KEY_STORAGE_PREFIX}_pub`);
  const storedFp = localStorage.getItem(`${KEY_STORAGE_PREFIX}_fp`);

  if (storedPriv && storedPub && storedFp) {
    try {
      const privJwk = JSON.parse(storedPriv);
      const pubJwk = JSON.parse(storedPub);

      const privateKey = await crypto.subtle.importKey(
        "jwk",
        privJwk,
        { name: ALGORITHM_NAME, namedCurve: NAMED_CURVE },
        true,
        ["sign"]
      );

      const publicKey = await crypto.subtle.importKey(
        "jwk",
        pubJwk,
        { name: ALGORITHM_NAME, namedCurve: NAMED_CURVE },
        true,
        ["verify"]
      );

      cachedKeyPair = {
        privateKey,
        publicKey,
        publicKeyFingerprint: storedFp,
        publicKeyJwk: pubJwk,
      };
      return cachedKeyPair;
    } catch (err) {
      console.warn("Error restoring existing ECDSA key, generating fresh pair:", err);
    }
  }

  // Generate new ECDSA P-256 Key Pair
  const keyPair = await crypto.subtle.generateKey(
    {
      name: ALGORITHM_NAME,
      namedCurve: NAMED_CURVE,
    },
    true, // extractable
    ["sign", "verify"]
  );

  const privJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);
  const pubJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);

  // Compute public key fingerprint (SHA-256 of canonical JWK string)
  const fp = await sha256String(JSON.stringify(pubJwk));
  const formattedFp = `NCB-ECDSA-${fp.substring(0, 16).toUpperCase()}`;

  localStorage.setItem(`${KEY_STORAGE_PREFIX}_priv`, JSON.stringify(privJwk));
  localStorage.setItem(`${KEY_STORAGE_PREFIX}_pub`, JSON.stringify(pubJwk));
  localStorage.setItem(`${KEY_STORAGE_PREFIX}_fp`, formattedFp);

  cachedKeyPair = {
    privateKey: keyPair.privateKey,
    publicKey: keyPair.publicKey,
    publicKeyFingerprint: formattedFp,
    publicKeyJwk: pubJwk,
  };

  return cachedKeyPair;
}

/**
 * Signs canonical payload and returns DigitalSignature object.
 */
export async function signCanonicalRecord(record: any): Promise<DigitalSignature> {
  const { privateKey, publicKeyFingerprint } = await getOrCreateDeviceKeyPair();
  const canonicalHash = await hashCanonicalRecord(record);

  const encoder = new TextEncoder();
  const hashBytes = encoder.encode(canonicalHash);

  const signatureBuffer = await crypto.subtle.sign(
    {
      name: ALGORITHM_NAME,
      hash: { name: HASH_NAME },
    },
    privateKey,
    hashBytes
  );

  // Convert signature bytes to Base64
  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  const base64Signature = btoa(String.fromCharCode(...signatureArray));

  return {
    algorithm: `ECDSA (${NAMED_CURVE} / ${HASH_NAME})`,
    value: base64Signature,
    publicKeyFingerprint,
    signedAt: new Date().toISOString(),
  };
}

/**
 * Comprehensive verification of record integrity:
 * 1. Verifies image SHA-256 against actual stored image bytes.
 * 2. Recalculates canonical record SHA-256 and compares with stored recordHash.
 * 3. Verifies ECDSA signature using device public key.
 */
export async function verifyRecordIntegrity(record: TestRecord): Promise<{
  isValid: boolean;
  imageHashMatch: boolean;
  recordHashMatch: boolean;
  signatureValid: boolean;
  computedImageHash: string;
  computedRecordHash: string;
  details: string[];
}> {
  const details: string[] = [];
  let imageHashMatch = false;
  let recordHashMatch = false;
  let signatureValid = false;

  // 1. Verify Image Hash
  let computedImageHash = "";
  try {
    computedImageHash = await hashImageBase64(record.image.data);
    imageHashMatch = computedImageHash.toLowerCase() === record.image.sha256.toLowerCase();
    if (imageHashMatch) {
      details.push("Image binary SHA-256 hash verified successfully.");
    } else {
      details.push(
        `Image hash mismatch! Expected: ${record.image.sha256.slice(0, 16)}..., Recomputed: ${computedImageHash.slice(0, 16)}...`
      );
    }
  } catch (err) {
    details.push(`Image hash calculation failed: ${err}`);
  }

  // 2. Verify Canonical Record Hash
  let computedRecordHash = "";
  try {
    computedRecordHash = await hashCanonicalRecord(record);
    recordHashMatch = computedRecordHash.toLowerCase() === record.recordHash.toLowerCase();
    if (recordHashMatch) {
      details.push("Canonical record SHA-256 hash matches cryptographic seal.");
    } else {
      details.push(
        `Record hash mismatch! Expected: ${record.recordHash.slice(0, 16)}..., Recomputed: ${computedRecordHash.slice(0, 16)}...`
      );
    }
  } catch (err) {
    details.push(`Canonical record hash calculation failed: ${err}`);
  }

  // 3. Verify Signature
  try {
    const { publicKey } = await getOrCreateDeviceKeyPair();
    const encoder = new TextEncoder();
    // Signature was performed over canonical hash string
    const hashBytes = encoder.encode(record.recordHash);

    const binarySignature = atob(record.signature.value);
    const signatureBytes = new Uint8Array(binarySignature.length);
    for (let i = 0; i < binarySignature.length; i++) {
      signatureBytes[i] = binarySignature.charCodeAt(i);
    }

    signatureValid = await crypto.subtle.verify(
      {
        name: ALGORITHM_NAME,
        hash: { name: HASH_NAME },
      },
      publicKey,
      signatureBytes,
      hashBytes
    );

    if (signatureValid) {
      details.push("Prototype ECDSA P-256 digital signature cryptographically verified.");
    } else {
      details.push("Prototype ECDSA digital signature verification failed!");
    }
  } catch (err) {
    details.push(`Digital signature verification threw error: ${err}`);
  }

  const isValid = imageHashMatch && recordHashMatch && signatureValid;
  return {
    isValid,
    imageHashMatch,
    recordHashMatch,
    signatureValid,
    computedImageHash,
    computedRecordHash,
    details,
  };
}

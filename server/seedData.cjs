const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { readDb, writeDb, DEFAULT_USERS } = require('./db.cjs');

function getCardDataUrl(filename) {
  const filePath = path.join(__dirname, '..', 'public', 'test-cards', filename);
  if (fs.existsSync(filePath)) {
    const buffer = fs.readFileSync(filePath);
    return `data:image/png;base64,${buffer.toString('base64')}`;
  }
  return '';
}

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function seedDatabaseIfEmpty() {
  const db = readDb();
  if (db.tests && db.tests.length > 0) {
    console.log(`Database already has ${db.tests.length} records, skipping seed.`);
    return;
  }

  const img1 = getCardDataUrl('1_Positive_Substance_A_CobaltBlue.png');
  const img2 = getCardDataUrl('2_Positive_Substance_B_MarquisViolet.png');
  const img3 = getCardDataUrl('3_Negative_Control_SolventBaseline.png');
  const img4 = getCardDataUrl('4_Inconclusive_Murky_Precipitate.png');

  const initialTests = [
    {
      id: "FT-2026-000841",
      operatorId: "NCB-DEL-7419",
      operatorEmail: "r.verma@ncb.gov.in",
      operatorName: "Insp. Rajesh Verma",
      testType: "Suspected Substance A (Colorimetric Field Kit)",
      kitBatchNumber: "EXP-2026-9281",
      sampleReference: "SMP-NDLS-0918-01",
      timestamp: "2026-09-18T10:14:22.000Z",
      notes: "Intercepted courier consignment at cargo terminal bay 4. Immediate cobalt blue color reaction.",
      latitude: 28.5562,
      longitude: 77.0999,
      accuracy: 6,
      address: "Cargo Terminal Bay 4, IGI Airport, New Delhi",
      classificationResult: "POSITIVE",
      confidence: 94.6,
      calibrationQuality: "GOOD",
      reagentHueRange: "185° - 245°",
      observedHue: 214,
      observedSaturation: 0.82,
      observedValue: 0.74,
      normalizedRgb: [29, 78, 216],
      imageData: img1,
      imageSha256: sha256(img1 || "img1"),
      recordHash: sha256("FT-2026-000841-CANONICAL-RECORD"),
      signatureAlgorithm: "ECDSA (P-256 / SHA-256)",
      signatureValue: "MEQCIG71J8V+9jFv0kL4z9aB5rY2k1hP3sE9dC4bA8fX1v7hAiA2zY7wL4mN8kP9qR3tS1uV4wX7yZ0aB2cE5gH8jK9==",
      publicKeyFingerprint: "NCB-ECDSA-8E4B92AC1499FE31",
      integrityStatus: "VERIFIED",
      labDispatchStatus: "DISPATCHED_TO_CFSL",
      dispatchSlipNumber: "CFSL-DEL-2026-4491",
      dispatchedAt: "2026-09-18T11:00:00.000Z",
      dispatchedBy: "Supt. S. K. Mehta (admin@ncb.gov.in)",
      applicationVersion: "FieldTest-Companion-v1.0.0",
    },
    {
      id: "FT-2026-000842",
      operatorId: "NCB-MUM-4122",
      operatorEmail: "a.nair@ncb.gov.in",
      operatorName: "Sub-Insp. Ananya Nair",
      testType: "Suspected Substance B (Colorimetric Field Kit)",
      kitBatchNumber: "EXP-2026-8814",
      sampleReference: "SMP-MUM-0917-88",
      timestamp: "2026-09-17T16:32:10.000Z",
      notes: "Customs container examination. Deep purple color evolution observed.",
      latitude: 18.9401,
      longitude: 72.8346,
      accuracy: 9,
      address: "Customs Inspection Post, Mumbai Port Trust",
      classificationResult: "POSITIVE",
      confidence: 96.2,
      calibrationQuality: "GOOD",
      reagentHueRange: "265° - 325°",
      observedHue: 288,
      observedSaturation: 0.86,
      observedValue: 0.62,
      normalizedRgb: [126, 34, 206],
      imageData: img2,
      imageSha256: sha256(img2 || "img2"),
      recordHash: sha256("FT-2026-000842-CANONICAL-RECORD"),
      signatureAlgorithm: "ECDSA (P-256 / SHA-256)",
      signatureValue: "MEYCIQDf7x1v9wL2z0aB4cE8gH1jK3mN5kP7qR9tS2uV4wX7AiEA8bA1cE3gH5jK7mN9kP1qR3tS5uV7wX9yZ1aB3cE=",
      publicKeyFingerprint: "NCB-ECDSA-8E4B92AC1499FE31",
      integrityStatus: "VERIFIED",
      labDispatchStatus: "PENDING_LOCAL_REVIEW",
      applicationVersion: "FieldTest-Companion-v1.0.0",
    },
    {
      id: "FT-2026-000843",
      operatorId: "NCB-DEL-7419",
      operatorEmail: "r.verma@ncb.gov.in",
      operatorName: "Insp. Rajesh Verma",
      testType: "Suspected Substance A (Colorimetric Field Kit)",
      kitBatchNumber: "EXP-2026-9281",
      sampleReference: "SMP-NDLS-0917-12",
      timestamp: "2026-09-17T11:05:44.000Z",
      notes: "Routine courier verification. Reaction well remained clear light amber solvent.",
      latitude: 28.6315,
      longitude: 77.2167,
      accuracy: 8,
      address: "Sorting Facility, Connaught Place, New Delhi",
      classificationResult: "NEGATIVE",
      confidence: 93.8,
      calibrationQuality: "GOOD",
      reagentHueRange: "185° - 245°",
      observedHue: 48,
      observedSaturation: 0.11,
      observedValue: 0.92,
      normalizedRgb: [254, 243, 199],
      imageData: img3,
      imageSha256: sha256(img3 || "img3"),
      recordHash: sha256("FT-2026-000843-CANONICAL-RECORD"),
      signatureAlgorithm: "ECDSA (P-256 / SHA-256)",
      signatureValue: "MEQCID9kP1qR3tS5uV7wX9yZ1aB3cE5gH7jK9mN1kP3qR5tAiB4cE6gH8jK0mN2kP4qR6tS8uV0wX2yZ4aB6cE8gH0==",
      publicKeyFingerprint: "NCB-ECDSA-8E4B92AC1499FE31",
      integrityStatus: "VERIFIED",
      labDispatchStatus: "ARCHIVED_NEGATIVE",
      applicationVersion: "FieldTest-Companion-v1.0.0",
    },
    {
      id: "FT-2026-000844",
      operatorId: "NCB-KOL-8831",
      operatorEmail: "s.sengupta@ncb.gov.in",
      operatorName: "Officer Subhash Sengupta",
      testType: "Multi-Purpose Field Screening Kit",
      kitBatchNumber: "EXP-2026-7732",
      sampleReference: "SMP-KOL-0916-41",
      timestamp: "2026-09-16T14:48:19.000Z",
      notes: "Impounded brown organic powder. High turbidity in solvent mixture.",
      latitude: 22.5726,
      longitude: 88.3639,
      accuracy: 14,
      address: "Strand Road Checkpoint, Kolkata Port Area",
      classificationResult: "INCONCLUSIVE",
      confidence: 61.5,
      calibrationQuality: "ACCEPTABLE",
      reagentHueRange: "155° - 215°",
      observedHue: 32,
      observedSaturation: 0.22,
      observedValue: 0.52,
      normalizedRgb: [133, 115, 101],
      imageData: img4,
      imageSha256: sha256(img4 || "img4"),
      recordHash: sha256("FT-2026-000844-CANONICAL-RECORD"),
      signatureAlgorithm: "ECDSA (P-256 / SHA-256)",
      signatureValue: "MEYCIQC0mN2kP4qR6tS8uV0wX2yZ4aB6cE8gH0jK2mN4kP6qAiEA8gH0jK2mN4kP6qR8tS0uV2wX4yZ6aB8cE0gH2jK=",
      publicKeyFingerprint: "NCB-ECDSA-8E4B92AC1499FE31",
      integrityStatus: "VERIFIED",
      labDispatchStatus: "DISPATCHED_TO_CFSL",
      dispatchSlipNumber: "CFSL-KOL-2026-1188",
      dispatchedAt: "2026-09-16T17:00:00.000Z",
      dispatchedBy: "Supt. S. K. Mehta (admin@ncb.gov.in)",
      applicationVersion: "FieldTest-Companion-v1.0.0",
    },
    {
      id: "FT-2026-000845",
      operatorId: "NCB-DEL-7419",
      operatorEmail: "r.verma@ncb.gov.in",
      operatorName: "Insp. Rajesh Verma",
      testType: "Suspected Substance A (Colorimetric Field Kit)",
      kitBatchNumber: "EXP-2026-9281",
      sampleReference: "SMP-NDLS-0916-09",
      timestamp: "2026-09-16T09:20:05.000Z",
      notes: "Commercial shipment intercept. Clear deep blue reaction.",
      latitude: 28.5852,
      longitude: 77.2145,
      accuracy: 8,
      address: "Lodhi Road Operations Division, New Delhi",
      classificationResult: "POSITIVE",
      confidence: 95.1,
      calibrationQuality: "GOOD",
      reagentHueRange: "185° - 245°",
      observedHue: 216,
      observedSaturation: 0.84,
      observedValue: 0.72,
      normalizedRgb: [29, 78, 216],
      imageData: img1,
      imageSha256: sha256(img1 || "img1"),
      recordHash: sha256("FT-2026-000845-CANONICAL-RECORD"),
      signatureAlgorithm: "ECDSA (P-256 / SHA-256)",
      signatureValue: "MEQCIH2jK4mN6kP8qR0tS2uV4wX6yZ8aB0cE2gH4jK6mN8kPAiB8cE0gH2jK4mN6kP8qR0tS2uV4wX6yZ8aB0cE2gH=",
      publicKeyFingerprint: "NCB-ECDSA-8E4B92AC1499FE31",
      integrityStatus: "VERIFIED",
      labDispatchStatus: "DISPATCHED_TO_CFSL",
      dispatchSlipNumber: "CFSL-DEL-2026-4402",
      dispatchedAt: "2026-09-16T12:30:00.000Z",
      dispatchedBy: "Supt. S. K. Mehta (admin@ncb.gov.in)",
      applicationVersion: "FieldTest-Companion-v1.0.0",
    },
  ];

  db.tests = initialTests;
  writeDb(db);
  console.log(`Successfully seeded database with ${initialTests.length} initial test records!`);
}

module.exports = {
  seedDatabaseIfEmpty,
};

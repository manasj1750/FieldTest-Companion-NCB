import type { TestRecord, OperatorProfile } from "../../types/testRecord";
import { createPreloadedDemoRecords } from "./demoRecords";

const STORAGE_KEY_RECORDS = "fieldtest_records_v1";
const STORAGE_KEY_OPERATOR = "fieldtest_operator_profile_v1";

const DEFAULT_OPERATOR: OperatorProfile = {
  operatorId: "NCB-OP-104",
  name: "Insp. R. Verma",
  badgeNumber: "NCB-DEL-7419",
  unit: "Field Interdiction Taskforce",
  station: "Lodhi Road Operations, New Delhi",
};

/**
 * Initializes and retrieves all test records.
 */
export function getStoredRecords(): TestRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECORDS);
    if (!raw) {
      const demoRecords = createPreloadedDemoRecords();
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(demoRecords));
      return demoRecords;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading stored records, initializing demo records:", err);
    const demoRecords = createPreloadedDemoRecords();
    return demoRecords;
  }
}

/**
 * Retrieves a single record by ID.
 */
export function getRecordById(id: string): TestRecord | undefined {
  const records = getStoredRecords();
  return records.find((r) => r.id === id);
}

/**
 * Saves a new record to storage (prepended as latest).
 */
export function saveRecord(record: TestRecord): void {
  const records = getStoredRecords();
  // Filter out any existing record with same ID
  const filtered = records.filter((r) => r.id !== record.id);
  const updated = [record, ...filtered];
  localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(updated));
  window.dispatchEvent(new Event("fieldtest_records_updated"));
}

/**
 * Updates an existing record.
 */
export function updateRecord(record: TestRecord): void {
  const records = getStoredRecords();
  const index = records.findIndex((r) => r.id === record.id);
  if (index !== -1) {
    records[index] = record;
    localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
    window.dispatchEvent(new Event("fieldtest_records_updated"));
  }
}

/**
 * Deletes a record by ID.
 */
export function deleteRecord(id: string): void {
  const records = getStoredRecords();
  const updated = records.filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(updated));
  window.dispatchEvent(new Event("fieldtest_records_updated"));
}

/**
 * Resets storage to original 10 demo records.
 */
export function resetToDemoRecords(): TestRecord[] {
  const demoRecords = createPreloadedDemoRecords();
  localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(demoRecords));
  window.dispatchEvent(new Event("fieldtest_records_updated"));
  return demoRecords;
}

/**
 * Retrieves current operator profile.
 */
export function getStoredOperatorProfile(): OperatorProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_OPERATOR);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_OPERATOR, JSON.stringify(DEFAULT_OPERATOR));
      return DEFAULT_OPERATOR;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_OPERATOR;
  }
}

/**
 * Saves updated operator profile.
 */
export function saveStoredOperatorProfile(profile: OperatorProfile): void {
  localStorage.setItem(STORAGE_KEY_OPERATOR, JSON.stringify(profile));
  window.dispatchEvent(new Event("fieldtest_operator_updated"));
}

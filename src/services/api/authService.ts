import type { UserAccount } from "../../types/auth";
import { loginApi, registerApi } from "./apiClient";

const AUTH_STORAGE_KEY = "fieldtest_auth_user_v2";

export const DEMO_PRESET_ACCOUNTS: UserAccount[] = [
  {
    id: "USR-001",
    email: "admin@ncb.gov.in",
    name: "Supt. S. K. Mehta",
    badgeNumber: "NCB-HQ-001",
    rank: "Superintendent of Police",
    unit: "Headquarters Forensic & Operations Division",
    station: "NCB HQ, Lodhi Road, New Delhi",
    role: "admin",
    createdAt: "2026-01-10T09:00:00.000Z",
  },
  {
    id: "USR-002",
    email: "r.verma@ncb.gov.in",
    name: "Insp. Rajesh Verma",
    badgeNumber: "NCB-DEL-7419",
    rank: "Inspector",
    unit: "Field Interdiction Taskforce",
    station: "Delhi Zonal Unit, New Delhi",
    role: "officer",
    createdAt: "2026-02-15T11:30:00.000Z",
  },
  {
    id: "USR-003",
    email: "a.nair@ncb.gov.in",
    name: "Sub-Insp. Ananya Nair",
    badgeNumber: "NCB-MUM-4122",
    rank: "Sub-Inspector",
    unit: "Maritime Cargo Inspection Division",
    station: "Mumbai Zonal Unit, Port Trust",
    role: "officer",
    createdAt: "2026-03-01T14:20:00.000Z",
  },
  {
    id: "USR-004",
    email: "s.sengupta@ncb.gov.in",
    name: "Officer Subhash Sengupta",
    badgeNumber: "NCB-KOL-8831",
    rank: "Intelligence Officer",
    unit: "Border & Port Surveillance",
    station: "Kolkata Zonal Unit, Strand Road",
    role: "officer",
    createdAt: "2026-03-20T10:15:00.000Z",
  },
];

export function getActiveUser(): UserAccount {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error reading stored auth user:", err);
  }
  // Default to Inspector Verma
  const defaultUser = DEMO_PRESET_ACCOUNTS[1];
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(defaultUser));
  return defaultUser;
}

export function setActiveUser(user: UserAccount): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("fieldtest_auth_changed"));
}

export async function loginOfficer(email: string, pass: string): Promise<UserAccount> {
  // Try remote backend API
  try {
    const res = await loginApi(email, pass);
    setActiveUser(res.user);
    return res.user;
  } catch (err) {
    // If backend offline or matching preset
    const preset = DEMO_PRESET_ACCOUNTS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (preset) {
      setActiveUser(preset);
      return preset;
    }
    throw err;
  }
}

export async function registerOfficer(data: {
  email: string;
  password: string;
  name: string;
  badgeNumber: string;
  rank?: string;
  unit?: string;
  station?: string;
}): Promise<UserAccount> {
  try {
    const res = await registerApi(data);
    setActiveUser(res.user);
    return res.user;
  } catch (err) {
    // Local fallback creation
    const localUser: UserAccount = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      email: data.email.toLowerCase(),
      name: data.name,
      badgeNumber: data.badgeNumber.toUpperCase(),
      rank: data.rank || "Officer",
      unit: data.unit || "Field Operations",
      station: data.station || "Local Police Station",
      role: "officer",
      createdAt: new Date().toISOString(),
    };
    setActiveUser(localUser);
    return localUser;
  }
}

export function logoutUser(): void {
  // Switch to admin or first officer
  setActiveUser(DEMO_PRESET_ACCOUNTS[0]);
}

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_FILE = path.join(__dirname, '..', 'data', 'fieldtest_db.json');

// Default initial users
const DEFAULT_USERS = [
  {
    id: "USR-001",
    email: "admin@ncb.gov.in",
    password: "admin123", // in production use bcrypt/scrypt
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
    password: "officer123",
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
    password: "officer123",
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
    password: "officer123",
    name: "Officer Subhash Sengupta",
    badgeNumber: "NCB-KOL-8831",
    rank: "Intelligence Officer",
    unit: "Border & Port Surveillance",
    station: "Kolkata Zonal Unit, Strand Road",
    role: "officer",
    createdAt: "2026-03-20T10:15:00.000Z",
  },
];

function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialDb = {
        users: DEFAULT_USERS,
        tests: [],
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf8');
      return initialDb;
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file:", err);
    return { users: DEFAULT_USERS, tests: [] };
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}

// User Methods
function findUserByEmail(email) {
  const db = readDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

function createUser(userData) {
  const db = readDb();
  const existing = db.users.find((u) => u.email.toLowerCase() === userData.email.toLowerCase());
  if (existing) {
    throw new Error("An officer account with this email address already exists.");
  }
  const newUser = {
    id: `USR-${Date.now().toString().slice(-4)}`,
    ...userData,
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeDb(db);
  return newUser;
}

function getAllUsers() {
  const db = readDb();
  return db.users.map(({ password, ...rest }) => rest);
}

// Test Record Methods
function getAllTests(filters = {}) {
  const db = readDb();
  let result = [...db.tests];

  if (filters.operatorEmail) {
    result = result.filter((t) => (t.operatorEmail || "").toLowerCase() === filters.operatorEmail.toLowerCase());
  }
  if (filters.result && filters.result !== 'ALL') {
    result = result.filter((t) => t.classificationResult === filters.result);
  }
  if (filters.testType && filters.testType !== 'ALL') {
    result = result.filter((t) => t.testType === filters.testType);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter((t) =>
      t.id.toLowerCase().includes(q) ||
      (t.operatorName && t.operatorName.toLowerCase().includes(q)) ||
      (t.operatorEmail && t.operatorEmail.toLowerCase().includes(q)) ||
      (t.testType && t.testType.toLowerCase().includes(q)) ||
      (t.address && t.address.toLowerCase().includes(q)) ||
      (t.sampleReference && t.sampleReference.toLowerCase().includes(q))
    );
  }

  // Sort newest first
  return result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

function getTestById(id) {
  const db = readDb();
  return db.tests.find((t) => t.id === id);
}

function saveTest(testData) {
  const db = readDb();
  const index = db.tests.findIndex((t) => t.id === testData.id);
  const record = {
    ...testData,
    uploadedAt: new Date().toISOString(),
    labDispatchStatus: testData.labDispatchStatus || "PENDING_LOCAL_REVIEW",
  };

  if (index >= 0) {
    db.tests[index] = record;
  } else {
    db.tests.unshift(record);
  }
  writeDb(db);
  return record;
}

function updateDispatchStatus(testId, status, trackingSlip, dispatchedBy) {
  const db = readDb();
  const test = db.tests.find((t) => t.id === testId);
  if (!test) {
    throw new Error("Test record not found");
  }
  test.labDispatchStatus = status;
  test.dispatchSlipNumber = trackingSlip;
  test.dispatchedAt = new Date().toISOString();
  test.dispatchedBy = dispatchedBy;
  writeDb(db);
  return test;
}

function getAdminSummary() {
  const db = readDb();
  const totalTests = db.tests.length;
  const positive = db.tests.filter((t) => t.classificationResult === "POSITIVE").length;
  const negative = db.tests.filter((t) => t.classificationResult === "NEGATIVE").length;
  const inconclusive = db.tests.filter((t) => t.classificationResult === "INCONCLUSIVE").length;
  const dispatchedToLab = db.tests.filter((t) => t.labDispatchStatus === "DISPATCHED_TO_CFSL").length;

  // Officers stats
  const officerStats = db.users.filter((u) => u.role === "officer").map((off) => {
    const offTests = db.tests.filter((t) => (t.operatorEmail || "").toLowerCase() === off.email.toLowerCase() || t.operatorId === off.badgeNumber);
    const pos = offTests.filter((t) => t.classificationResult === "POSITIVE").length;
    const latestTest = offTests[0];
    return {
      id: off.id,
      name: off.name,
      email: off.email,
      badgeNumber: off.badgeNumber,
      rank: off.rank,
      station: off.station,
      unit: off.unit,
      totalTests: offTests.length,
      positiveCount: pos,
      lastActive: latestTest ? latestTest.timestamp : off.createdAt,
    };
  });

  return {
    totalTests,
    positive,
    negative,
    inconclusive,
    dispatchedToLab,
    totalOfficers: db.users.filter((u) => u.role === "officer").length,
    officerStats,
  };
}

module.exports = {
  readDb,
  writeDb,
  findUserByEmail,
  createUser,
  getAllUsers,
  getAllTests,
  getTestById,
  saveTest,
  updateDispatchStatus,
  getAdminSummary,
  DEFAULT_USERS,
};

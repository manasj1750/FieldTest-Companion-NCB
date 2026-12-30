const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'data', 'fieldtest.db');
const JSON_BACKUP_PATH = path.join(__dirname, '..', 'data', 'fieldtest_db.json');

// Initialize SQLite database instance
const db = new DatabaseSync(DB_PATH);

// Enable WAL mode for high concurrency & foreign keys
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Create relational schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    badge_number TEXT NOT NULL,
    rank TEXT,
    unit TEXT,
    station TEXT,
    role TEXT DEFAULT 'officer',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS test_records (
    id TEXT PRIMARY KEY,
    operator_id TEXT NOT NULL,
    operator_email TEXT NOT NULL,
    operator_name TEXT NOT NULL,
    test_type TEXT NOT NULL,
    kit_batch_number TEXT,
    sample_reference TEXT,
    timestamp TEXT NOT NULL,
    notes TEXT,
    latitude REAL,
    longitude REAL,
    accuracy REAL,
    address TEXT,
    classification_result TEXT NOT NULL,
    confidence REAL,
    calibration_quality TEXT,
    reagent_hue_range TEXT,
    observed_hue REAL,
    observed_saturation REAL,
    observed_value REAL,
    normalized_rgb TEXT,
    image_data TEXT,
    image_sha256 TEXT,
    record_hash TEXT,
    signature_algorithm TEXT,
    signature_value TEXT,
    public_key_fingerprint TEXT,
    integrity_status TEXT,
    application_version TEXT,
    lab_dispatch_status TEXT,
    dispatch_slip_number TEXT,
    dispatched_at TEXT,
    dispatched_by TEXT,
    uploaded_at TEXT NOT NULL,
    FOREIGN KEY (operator_email) REFERENCES users(email) ON UPDATE CASCADE
  );

  CREATE TABLE IF NOT EXISTS audit_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    record_id TEXT,
    actor_email TEXT,
    timestamp TEXT NOT NULL,
    details TEXT
  );
`);

// Pre-seed or migrate from JSON if SQLite is empty
function seedOrMigrate() {
  if (fs.existsSync(JSON_BACKUP_PATH)) {
    try {
      const jsonData = JSON.parse(fs.readFileSync(JSON_BACKUP_PATH, 'utf8'));
      const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
      
      if (userCount === 0) {
        const insertUser = db.prepare(`
          INSERT OR IGNORE INTO users 
          (id, email, password, name, badge_number, rank, unit, station, role, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const u of (jsonData.users || [])) {
          insertUser.run(
            u.id, u.email, u.password || 'officer123', u.name,
            u.badgeNumber || u.badge_number || 'NCB-FLD-0000', u.rank || 'Officer',
            u.unit || 'Field Unit', u.station || 'Zonal Unit',
            u.role || 'officer', u.createdAt || new Date().toISOString()
          );
        }
      }

      const testCount = db.prepare('SELECT COUNT(*) as count FROM test_records').get().count;
      if (testCount === 0) {
        const insertTest = db.prepare(`
          INSERT OR REPLACE INTO test_records 
          (id, operator_id, operator_email, operator_name, test_type, kit_batch_number, sample_reference,
           timestamp, notes, latitude, longitude, accuracy, address, classification_result, confidence,
           calibration_quality, reagent_hue_range, observed_hue, observed_saturation, observed_value,
           normalized_rgb, image_data, image_sha256, record_hash, signature_algorithm, signature_value,
           public_key_fingerprint, integrity_status, application_version, lab_dispatch_status,
           dispatch_slip_number, dispatched_at, dispatched_by, uploaded_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const t of (jsonData.tests || [])) {
          insertTest.run(
            t.id, t.operatorId || t.operator_id || 'NCB-01',
            t.operatorEmail || t.operator_email || 'officer@ncb.gov.in',
            t.operatorName || t.operator_name || 'Officer',
            t.testType || t.test_type || 'Presumptive Kit',
            t.kitBatchNumber || t.kit_batch_number || null,
            t.sampleReference || t.sample_reference || null,
            t.timestamp || new Date().toISOString(),
            t.notes || '',
            t.latitude !== undefined ? t.latitude : 0,
            t.longitude !== undefined ? t.longitude : 0,
            t.accuracy !== undefined ? t.accuracy : 10,
            t.address || '',
            t.classificationResult || t.classification_result || 'POSITIVE',
            t.confidence !== undefined ? t.confidence : 0,
            t.calibrationQuality || t.calibration_quality || 'GOOD',
            t.reagentHueRange || t.reagent_hue_range || null,
            t.observedHue !== undefined ? t.observedHue : 0,
            t.observedSaturation !== undefined ? t.observedSaturation : 0,
            t.observedValue !== undefined ? t.observedValue : 0,
            JSON.stringify(t.normalizedRgb || t.normalized_rgb || [0,0,0]),
            t.imageData || t.image_data || '',
            t.imageSha256 || t.image_sha256 || '',
            t.recordHash || t.record_hash || '',
            t.signatureAlgorithm || t.signature_algorithm || 'ECDSA-P256-SHA256',
            t.signatureValue || t.signature_value || '',
            t.publicKeyFingerprint || t.public_key_fingerprint || '',
            t.integrityStatus || t.integrity_status || 'VERIFIED_GENUINE',
            t.applicationVersion || t.application_version || '2.0-DB',
            t.labDispatchStatus || t.lab_dispatch_status || 'PENDING_LOCAL_REVIEW',
            t.dispatchSlipNumber || t.dispatch_slip_number || null,
            t.dispatchedAt || t.dispatched_at || null,
            t.dispatchedBy || t.dispatched_by || null,
            t.uploadedAt || t.uploaded_at || new Date().toISOString()
          );
        }
      }

      console.log(`[SQLite] Database verified: Users=${db.prepare('SELECT COUNT(*) as c FROM users').get().c}, Tests=${db.prepare('SELECT COUNT(*) as c FROM test_records').get().c}`);
    } catch (e) {
      console.error('[SQLite] Migration error:', e);
    }
  }
}

seedOrMigrate();

function mapTestRow(row) {
  if (!row) return null;
  let normRgb = [0, 0, 0];
  try {
    normRgb = typeof row.normalized_rgb === 'string' ? JSON.parse(row.normalized_rgb) : row.normalized_rgb;
  } catch (e) {
    normRgb = [0, 0, 0];
  }
  return {
    id: row.id,
    operatorId: row.operator_id,
    operatorEmail: row.operator_email,
    operatorName: row.operator_name,
    testType: row.test_type,
    kitBatchNumber: row.kit_batch_number,
    sampleReference: row.sample_reference,
    timestamp: row.timestamp,
    notes: row.notes,
    latitude: row.latitude,
    longitude: row.longitude,
    accuracy: row.accuracy,
    address: row.address,
    classificationResult: row.classification_result,
    confidence: row.confidence,
    calibrationQuality: row.calibration_quality,
    reagentHueRange: row.reagent_hue_range,
    observedHue: row.observed_hue,
    observedSaturation: row.observed_saturation,
    observedValue: row.observed_value,
    normalizedRgb: normRgb,
    imageData: row.image_data,
    imageSha256: row.image_sha256,
    recordHash: row.record_hash,
    signatureAlgorithm: row.signature_algorithm,
    signatureValue: row.signature_value,
    publicKeyFingerprint: row.public_key_fingerprint,
    integrityStatus: row.integrity_status,
    applicationVersion: row.application_version,
    labDispatchStatus: row.lab_dispatch_status,
    dispatchSlipNumber: row.dispatch_slip_number,
    dispatchedAt: row.dispatched_at,
    dispatchedBy: row.dispatched_by,
    uploadedAt: row.uploaded_at,
  };
}

function findUserByEmail(email) {
  const row = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email);
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    password: row.password,
    name: row.name,
    badgeNumber: row.badge_number,
    rank: row.rank,
    unit: row.unit,
    station: row.station,
    role: row.role,
    createdAt: row.created_at,
  };
}

function createUser(userData) {
  const existing = findUserByEmail(userData.email);
  if (existing) {
    throw new Error('An officer account with this email address already exists in the database.');
  }
  const id = `USR-${Date.now().toString().slice(-4)}`;
  const createdAt = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO users (id, email, password, name, badge_number, rank, unit, station, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, userData.email, userData.password || 'officer123', userData.name,
    userData.badgeNumber || userData.badge_number || 'NCB-FLD-0000',
    userData.rank || 'Inspector', userData.unit || 'Field Interdiction',
    userData.station || 'Zonal Unit', userData.role || 'officer', createdAt
  );

  db.prepare(`
    INSERT INTO audit_ledger (event_type, record_id, actor_email, timestamp, details)
    VALUES (?, ?, ?, ?, ?)
  `).run('OFFICER_REGISTERED', id, userData.email, createdAt, `Registered officer ${userData.name}`);

  return { id, ...userData, createdAt };
}

function getAllUsers() {
  const rows = db.prepare('SELECT id, email, name, badge_number, rank, unit, station, role, created_at FROM users').all();
  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    name: r.name,
    badgeNumber: r.badge_number,
    rank: r.rank,
    unit: r.unit,
    station: r.station,
    role: r.role,
    createdAt: r.created_at,
  }));
}

function getAllTests(filters = {}) {
  let query = 'SELECT * FROM test_records WHERE 1=1';
  const params = [];

  if (filters.operatorEmail) {
    query += ' AND LOWER(operator_email) = LOWER(?)';
    params.push(filters.operatorEmail);
  }
  if (filters.result && filters.result !== 'ALL') {
    query += ' AND classification_result = ?';
    params.push(filters.result);
  }
  if (filters.testType && filters.testType !== 'ALL') {
    query += ' AND test_type = ?';
    params.push(filters.testType);
  }
  if (filters.search) {
    const q = `%${filters.search.toLowerCase()}%`;
    query += ` AND (
      LOWER(id) LIKE ? OR
      LOWER(operator_name) LIKE ? OR
      LOWER(operator_email) LIKE ? OR
      LOWER(test_type) LIKE ? OR
      LOWER(address) LIKE ? OR
      LOWER(sample_reference) LIKE ?
    )`;
    params.push(q, q, q, q, q, q);
  }

  query += ' ORDER BY timestamp DESC';
  const rows = db.prepare(query).all(...params);
  return rows.map(mapTestRow);
}

function getTestById(id) {
  const row = db.prepare('SELECT * FROM test_records WHERE id = ?').get(id);
  return mapTestRow(row);
}

function saveTest(testData) {
  const uploadedAt = new Date().toISOString();
  const labStatus = testData.labDispatchStatus || (testData.classificationResult === 'POSITIVE' ? 'PENDING_LOCAL_REVIEW' : 'ARCHIVED_NEGATIVE');

  db.prepare(`
    INSERT OR REPLACE INTO test_records 
    (id, operator_id, operator_email, operator_name, test_type, kit_batch_number, sample_reference,
     timestamp, notes, latitude, longitude, accuracy, address, classification_result, confidence,
     calibration_quality, reagent_hue_range, observed_hue, observed_saturation, observed_value,
     normalized_rgb, image_data, image_sha256, record_hash, signature_algorithm, signature_value,
     public_key_fingerprint, integrity_status, application_version, lab_dispatch_status,
     dispatch_slip_number, dispatched_at, dispatched_by, uploaded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    testData.id, testData.operatorId || 'NCB-FLD-01', testData.operatorEmail, testData.operatorName || 'Officer',
    testData.testType || 'Colorimetric Kit', testData.kitBatchNumber || 'BATCH-2026', testData.sampleReference || 'REF-001',
    testData.timestamp || uploadedAt, testData.notes || '', testData.latitude || 0, testData.longitude || 0,
    testData.accuracy || 10, testData.address || 'Field Location', testData.classificationResult || 'POSITIVE',
    testData.confidence || 90.0, testData.calibrationQuality || 'GOOD', testData.reagentHueRange || '185-245',
    testData.observedHue || 0, testData.observedSaturation || 0, testData.observedValue || 0,
    JSON.stringify(testData.normalizedRgb || [0,0,0]), testData.imageData || '', testData.imageSha256 || '',
    testData.recordHash || '', testData.signatureAlgorithm || 'ECDSA-P256-SHA256',
    testData.signatureValue || '', testData.publicKeyFingerprint || '',
    testData.integrityStatus || 'VERIFIED_GENUINE', testData.applicationVersion || '2.0-DB',
    labStatus, testData.dispatchSlipNumber || null, testData.dispatchedAt || null,
    testData.dispatchedBy || null, uploadedAt
  );

  db.prepare(`
    INSERT INTO audit_ledger (event_type, record_id, actor_email, timestamp, details)
    VALUES (?, ?, ?, ?, ?)
  `).run('TEST_UPLOADED', testData.id, testData.operatorEmail, uploadedAt, `Presumptive ${testData.classificationResult} result anchored`);

  return getTestById(testData.id);
}

function updateDispatchStatus(testId, status, trackingSlip, dispatchedBy) {
  const dispatchedAt = new Date().toISOString();
  db.prepare(`
    UPDATE test_records 
    SET lab_dispatch_status = ?, dispatch_slip_number = ?, dispatched_at = ?, dispatched_by = ?
    WHERE id = ?
  `).run(status, trackingSlip, dispatchedAt, dispatchedBy, testId);

  db.prepare(`
    INSERT INTO audit_ledger (event_type, record_id, actor_email, timestamp, details)
    VALUES (?, ?, ?, ?, ?)
  `).run('CFSL_DISPATCH', testId, dispatchedBy, dispatchedAt, `Specimen dispatched under tracking ${trackingSlip}`);

  return getTestById(testId);
}

function getAdminSummary() {
  const totalTests = db.prepare('SELECT COUNT(*) as count FROM test_records').get().count;
  const positive = db.prepare('SELECT COUNT(*) as count FROM test_records WHERE classification_result = "POSITIVE"').get().count;
  const negative = db.prepare('SELECT COUNT(*) as count FROM test_records WHERE classification_result = "NEGATIVE"').get().count;
  const inconclusive = db.prepare('SELECT COUNT(*) as count FROM test_records WHERE classification_result = "INCONCLUSIVE"').get().count;
  const dispatchedToLab = db.prepare('SELECT COUNT(*) as count FROM test_records WHERE lab_dispatch_status = "DISPATCHED_TO_CFSL"').get().count;
  const totalOfficers = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "officer"').get().count;

  const officers = db.prepare('SELECT * FROM users WHERE role = "officer"').all();
  const officerStats = officers.map((off) => {
    const countRow = db.prepare('SELECT COUNT(*) as count FROM test_records WHERE LOWER(operator_email) = LOWER(?)').get(off.email);
    const posRow = db.prepare('SELECT COUNT(*) as count FROM test_records WHERE LOWER(operator_email) = LOWER(?) AND classification_result = "POSITIVE"').get(off.email);
    const latest = db.prepare('SELECT timestamp FROM test_records WHERE LOWER(operator_email) = LOWER(?) ORDER BY timestamp DESC LIMIT 1').get(off.email);

    return {
      id: off.id,
      name: off.name,
      email: off.email,
      badgeNumber: off.badge_number,
      rank: off.rank,
      station: off.station,
      unit: off.unit,
      totalTests: countRow.count,
      positiveCount: posRow.count,
      lastActive: latest ? latest.timestamp : off.created_at,
    };
  });

  return {
    totalTests,
    positive,
    negative,
    inconclusive,
    dispatchedToLab,
    totalOfficers,
    officerStats,
  };
}

function executeRawSql(sqlQuery) {
  const trimmed = (sqlQuery || '').trim();
  if (!trimmed) {
    throw new Error('Query string cannot be empty.');
  }

  const upper = trimmed.toUpperCase();
  if (upper.startsWith('SELECT') || upper.startsWith('PRAGMA') || upper.startsWith('EXPLAIN')) {
    const rows = db.prepare(trimmed).all();
    return {
      type: 'SELECT',
      rowCount: rows.length,
      rows,
    };
  }

  db.exec(trimmed);
  return {
    type: 'EXECUTE',
    status: 'SUCCESS',
  };
}

function getDatabaseOverview() {
  const tables = ['users', 'test_records', 'audit_ledger'];
  const overview = tables.map((tableName) => {
    const rowCount = db.prepare(`SELECT COUNT(*) as count FROM ${tableName}`).get().count;
    const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
    return {
      tableName,
      rowCount,
      columns: columns.map((col) => ({
        name: col.name,
        type: col.type,
        primaryKey: Boolean(col.pk),
        notNull: Boolean(col.notnull),
      })),
    };
  });

  const dbFileSize = fs.existsSync(DB_PATH) ? fs.statSync(DB_PATH).size : 0;

  return {
    dbEngine: 'SQLite 3 (Relational ACID Engine)',
    dbPath: DB_PATH,
    dbFileSizeKb: Math.round(dbFileSize / 1024),
    journalMode: 'WAL (Write-Ahead Logging)',
    foreignKeys: 'Enabled',
    tables: overview,
  };
}

module.exports = {
  findUserByEmail,
  createUser,
  getAllUsers,
  getAllTests,
  getTestById,
  saveTest,
  updateDispatchStatus,
  getAdminSummary,
  executeRawSql,
  getDatabaseOverview,
  DB_PATH,
};

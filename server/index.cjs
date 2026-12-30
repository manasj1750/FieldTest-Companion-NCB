const express = require('express');
const cors = require('cors');
const {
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
} = require('./sqliteDb.cjs');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'FieldTest Companion Central Police Database API',
    organization: 'Narcotics Control Bureau, Ministry of Home Affairs',
    timestamp: new Date().toISOString(),
  });
});

// Authentication: Register
app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password, name, badgeNumber, rank, unit, station } = req.body;
    if (!email || !password || !name || !badgeNumber) {
      return res.status(400).json({ error: 'Email, password, name, and badge number are required.' });
    }

    const newUser = createUser({
      email: email.trim().toLowerCase(),
      password,
      name: name.trim(),
      badgeNumber: badgeNumber.trim().toUpperCase(),
      rank: rank || 'Officer',
      unit: unit || 'Field Interdiction Taskforce',
      station: station || 'Zonal Enforcement Unit',
      role: 'officer',
    });

    const { password: _, ...safeUser } = newUser;
    const token = `ncb_session_${safeUser.id}_${Date.now()}`;
    res.status(201).json({ user: safeUser, token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Authentication: Login
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = findUserByEmail(email.trim());
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid police credentials or email ID.' });
    }

    const { password: _, ...safeUser } = user;
    const token = `ncb_session_${safeUser.id}_${Date.now()}`;
    res.json({ user: safeUser, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Current User Session
app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  const emailParam = req.query.email;

  if (emailParam) {
    const user = findUserByEmail(String(emailParam));
    if (user) {
      const { password: _, ...safeUser } = user;
      return res.json({ user: safeUser });
    }
  }

  // Check default admin or return error
  res.status(401).json({ error: 'No active officer session found.' });
});

// Tests: List all tests with filtering
app.get('/api/tests', (req, res) => {
  try {
    const { operatorEmail, result, testType, search } = req.query;
    const tests = getAllTests({ operatorEmail, result, testType, search });
    res.json(tests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Tests: Get single test
app.get('/api/tests/:id', (req, res) => {
  try {
    const test = getTestById(req.params.id);
    if (!test) {
      return res.status(404).json({ error: 'Test record not found' });
    }
    res.json(test);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Tests: Upload & synchronize test record to centralized database
app.post('/api/tests', (req, res) => {
  try {
    const testData = req.body;
    if (!testData.id || !testData.classificationResult) {
      return res.status(400).json({ error: 'Invalid test payload' });
    }

    const saved = saveTest(testData);
    console.log(`[DB] Test record ${saved.id} uploaded by ${saved.operatorName} (${saved.operatorEmail || saved.operatorId})`);
    res.status(201).json({
      message: 'Test record successfully stored and anchored in Central Police Database',
      record: saved,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Overview stats & KPIs
app.get('/api/admin/stats', (req, res) => {
  try {
    const summary = getAdminSummary();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Officers list and activity
app.get('/api/admin/officers', (req, res) => {
  try {
    const summary = getAdminSummary();
    res.json(summary.officerStats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Dispatch positive test to CFSL Lab
app.post('/api/admin/dispatch', (req, res) => {
  try {
    const { testId, trackingSlip, dispatchedBy } = req.body;
    if (!testId || !trackingSlip) {
      return res.status(400).json({ error: 'Test ID and tracking slip number are required.' });
    }
    const updated = updateDispatchStatus(
      testId,
      'DISPATCHED_TO_CFSL',
      trackingSlip,
      dispatchedBy || 'Superintendent S. K. Mehta (admin@ncb.gov.in)'
    );
    res.json({ message: 'Specimen formally dispatched to CFSL', record: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Database Inspector: Schema and table statistics
app.get('/api/db/overview', (req, res) => {
  try {
    const overview = getDatabaseOverview();
    res.json(overview);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Database Inspector: Execute raw SQL query
app.post('/api/db/query', (req, res) => {
  try {
    const { sql } = req.body;
    if (!sql || !sql.trim()) {
      return res.status(400).json({ error: 'SQL query string is required.' });
    }
    const result = executeRawSql(sql);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[API] FieldTest Central SQLite Database Server running on http://localhost:${PORT}`);
  console.log(`[SQLite] Database file: ${DB_PATH}`);
});

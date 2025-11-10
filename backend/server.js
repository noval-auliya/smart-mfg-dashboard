require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const db = require('./db');
const bcrypt = require('bcryptjs');
const { createDefaultAdmin, createToken, authMiddleware } = require('./auth');
const { SHIFTS } = require('./config');

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || '*';
const INGEST_API_KEY = process.env.INGEST_API_KEY || 'demo-ingest-key';

app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

function parseTimeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function getShiftInfo(ts) {
  // ts: Date object in server timezone.
  const d = new Date(ts);
  const minutes = d.getHours() * 60 + d.getMinutes();
  const sA = SHIFTS[0]; // 07:00-15:00
  const sB = SHIFTS[1]; // 15:00-23:00
  const sC = SHIFTS[2]; // 23:00-07:00 (cross midnight)
  const A_start = parseTimeToMinutes(sA.start);
  const A_end = parseTimeToMinutes(sA.end);
  const B_start = parseTimeToMinutes(sB.start);
  const B_end = parseTimeToMinutes(sB.end);
  const C_start = parseTimeToMinutes(sC.start);
  const C_end = parseTimeToMinutes(sC.end); // 07:00

  let shiftName = 'C';
  let date = new Date(d);
  if (minutes >= A_start && minutes < A_end) {
    shiftName = 'A';
  } else if (minutes >= B_start && minutes < B_end) {
    shiftName = 'B';
  } else {
    shiftName = 'C';
    // Between 00:00-07:00 belongs to previous day's Shift C
    if (minutes < C_end) {
      date.setDate(date.getDate() - 1);
    }
  }

  // Shift date is the date of the shift START
  const shiftDate = date.toISOString().slice(0,10); // YYYY-MM-DD
  return { shiftDate, shiftName };
}

// SSE clients
const clients = new Set();
function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) {
    res.write(payload);
  }
}

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email & password required' });
  const { rows } = await db.query('SELECT * FROM users WHERE email=$1', [email]);
  if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = createToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.get('/me', authMiddleware, async (req, res) => {
  const { rows } = await db.query('SELECT id, name, email, role FROM users WHERE id=$1', [req.user.sub]);
  res.json(rows[0]);
});

// --- Machines CRUD ---
app.get('/machines', authMiddleware, async (req, res) => {
  const { rows } = await db.query('SELECT * FROM machines ORDER BY id');
  res.json(rows);
});

app.post('/machines', authMiddleware, async (req, res) => {
  const { code, name, type, location } = req.body;
  if (!code || !name || !type) return res.status(400).json({ error: 'code, name, type required' });
  const { rows } = await db.query(
    'INSERT INTO machines(code, name, type, location) VALUES($1,$2,$3,$4) RETURNING *',
    [code, name, type, location || null]
  );
  res.status(201).json(rows[0]);
});

app.put('/machines/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { name, type, location, is_active } = req.body;
  const { rows } = await db.query(
    'UPDATE machines SET name=COALESCE($1,name), type=COALESCE($2,type), location=COALESCE($3,location), is_active=COALESCE($4,is_active), updated_at=now() WHERE id=$5 RETURNING *',
    [name, type, location, is_active, id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

app.delete('/machines/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  await db.query('DELETE FROM machines WHERE id=$1', [id]);
  res.status(204).end();
});

// --- Readings ingestion ---
function ingestAuth(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== INGEST_API_KEY) return res.status(401).json({ error: 'Invalid ingest API key' });
  next();
}

app.post('/machines/:id/readings', ingestAuth, async (req, res) => {
  const machineId = Number(req.params.id);
  const { items_per_minute, status, temperature, operator_id, operator_name, ts } = req.body;
  if (!items_per_minute && items_per_minute !== 0) return res.status(400).json({ error: 'items_per_minute required' });
  if (!status) return res.status(400).json({ error: 'status required' });

  const timestamp = ts ? new Date(ts) : new Date();
  const { shiftDate, shiftName } = getShiftInfo(timestamp);

  const insertReading = await db.query(
    `INSERT INTO machine_readings(machine_id, ts, items_per_minute, status, temperature, operator_id, operator_name)
     VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [machineId, timestamp.toISOString(), items_per_minute, status, temperature ?? null, operator_id ?? null, operator_name ?? null]
  );

  // Upsert aggregate
  const isRunning = status === 'RUNNING' ? 1 : 0;
  const isDown = status === 'RUNNING' ? 0 : 1;
  // We'll compute avgTemperature in SQL based on running count
  await db.query(
    `INSERT INTO shift_aggregates(shift_date, shift_name, machine_id, items_produced, avg_temperature, samples_count, runtime_minutes, downtime_minutes)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8)
     ON CONFLICT (shift_date, shift_name, machine_id)
     DO UPDATE SET
      items_produced = shift_aggregates.items_produced + EXCLUDED.items_produced,
      samples_count = shift_aggregates.samples_count + EXCLUDED.samples_count,
      avg_temperature = ROUND(
        COALESCE(((shift_aggregates.avg_temperature * shift_aggregates.samples_count) + COALESCE(EXCLUDED.avg_temperature,0)) / NULLIF(shift_aggregates.samples_count + EXCLUDED.samples_count,0), COALESCE(EXCLUDED.avg_temperature, shift_aggregates.avg_temperature))
      , 2),
      runtime_minutes = shift_aggregates.runtime_minutes + EXCLUDED.runtime_minutes,
      downtime_minutes = shift_aggregates.downtime_minutes + EXCLUDED.downtime_minutes`,
    [shiftDate, shiftName, machineId, items_per_minute, temperature ?? null, 1, isRunning, isDown]
  );

  // Broadcast to SSE subscribers
  broadcast('reading', {
    machine_id: machineId,
    ts: timestamp.toISOString(),
    items_per_minute, status, temperature, operator_id, operator_name,
    shift: { date: shiftDate, name: shiftName }
  });

  res.status(201).json({ ok: true });
});

// --- Reports ---
app.get('/reports/shift', authMiddleware, async (req, res) => {
  const { date, shift } = req.query;
  if (!date || !shift) return res.status(400).json({ error: 'date (YYYY-MM-DD) & shift (A|B|C) required' });
  const { rows } = await db.query(
    `SELECT sa.*, m.code AS machine_code, m.name AS machine_name, m.type AS machine_type, m.location
     FROM shift_aggregates sa
     JOIN machines m ON m.id = sa.machine_id
     WHERE sa.shift_date=$1 AND sa.shift_name=$2
     ORDER BY m.id`,
    [date, shift]
  );
  res.json(rows);
});

app.get('/reports/daily', authMiddleware, async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'date (YYYY-MM-DD) required' });
  const { rows } = await db.query(
    `SELECT m.id as machine_id, m.code as machine_code, m.name as machine_name, m.type as machine_type, m.location,
            SUM(sa.items_produced) as items_produced,
            ROUND(AVG(sa.avg_temperature), 2) as avg_temperature,
            SUM(sa.runtime_minutes) as runtime_minutes,
            SUM(sa.downtime_minutes) as downtime_minutes
     FROM shift_aggregates sa
     JOIN machines m ON m.id = sa.machine_id
     WHERE sa.shift_date=$1
     GROUP BY m.id, m.code, m.name, m.type, m.location
     ORDER BY m.id`,
    [date]
  );
  res.json(rows);
});

// --- SSE: real-time stream ---
app.get('/stream', authMiddleware, (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': FRONTEND_URL
  });
  res.flushHeaders();

  res.write('event: hello\ndata: {"ok": true}\n\n');
  clients.add(res);

  req.on('close', () => {
    clients.delete(res);
  });
});

async function start() {
  // Ensure tables exist
  await db.query('SELECT 1');
  await createDefaultAdmin();
  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
}

start().catch(err => {
  console.error('Startup error:', err);
  process.exit(1);
});

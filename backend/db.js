const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/smartmfg';

const pool = new Pool({
  connectionString: DATABASE_URL,
  // Uncomment if self-signed certs; disabled by default
  // ssl: { rejectUnauthorized: false }
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};

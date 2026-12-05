const { Pool } = require('pg');
const env = require('./config/env');

const sslConfig = env.pgSsl
  ? { rejectUnauthorized: env.pgSslRejectUnauthorized }
  : false;

const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: sslConfig,
  max: env.pgPoolMax,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

// Mengatur app.current_user_id bersifat lokal pada transaksi aktif agar kebijakan
// PostgreSQL Row-Level Security (RLS) bekerja berdampingan dengan filter WHERE user_id.
async function withUserContext(userId, callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT set_config('app.current_user_id', $1, true)", [String(userId)]);
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  pool,
  withUserContext,
};

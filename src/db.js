const { Pool } = require('pg');
require('dotenv').config();

const sslConfig =
  process.env.PG_SSL === 'true'
    ? {
      rejectUnauthorized: process.env.PG_SSL_REJECT_UNAUTHORIZED !== 'false',
    }
    : false;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: sslConfig,
  max: Number(process.env.PG_POOL_MAX) || 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

/**
 * Menjalankan kueri di dalam transaksi PostgreSQL dengan konteks user aktif.
 * SET LOCAL app.current_user_id memastikan kebijakan Row-Level Security (RLS)
 * mengisolasi data sehingga user hanya dapat melihat/mengubah baris miliknya sendiri.
 */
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

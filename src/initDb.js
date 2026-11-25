const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

async function initDb() {
  const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  console.log('Menjalankan migrasi skema PostgreSQL...');
  await pool.query(sql);
  console.log('Migrasi selesai! Tabel users, transactions, dan kebijakan RLS aktif.');
  await pool.end();
}

initDb().catch((err) => {
  console.error('Gagal menjalankan migrasi database:', err);
  process.exit(1);
});

require('dotenv').config();

function loadEnvConfig() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || !databaseUrl.trim()) {
    console.error('FATAL ERROR: DATABASE_URL belum diatur di file .env');
    process.exit(1);
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.length < 16) {
    console.error('FATAL ERROR: JWT_SECRET belum diatur di file .env atau kurang dari 16 karakter.');
    process.exit(1);
  }

  const corsOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : null;

  return {
    port: Number(process.env.PORT) || 3000,
    databaseUrl: databaseUrl.trim(),
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    corsOrigins,
    pgSsl: process.env.PG_SSL === 'true',
    pgSslRejectUnauthorized: process.env.PG_SSL_REJECT_UNAUTHORIZED !== 'false',
    pgPoolMax: Math.min(50, Math.max(2, Number(process.env.PG_POOL_MAX) || 10)),
  };
}

module.exports = loadEnvConfig();

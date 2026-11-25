const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Validasi variabel environment penting saat startup
if (!process.env.DATABASE_URL) {
  console.error('FATAL ERROR: DATABASE_URL belum diatur di file .env');
  process.exit(1);
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('FATAL ERROR: JWT_SECRET belum diatur di file .env atau kurang dari 16 karakter.');
  process.exit(1);
}

const { pool } = require('./db');
const { createRateLimiter, securityHeaders } = require('./middleware/security');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const transactionRoutes = require('./routes/transactions');
const reportRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(securityHeaders);

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
  : null;

app.use(
  cors({
    origin: allowedOrigins || true,
    credentials: true,
  })
);
app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

const authLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Terlalu banyak percobaan login/registrasi. Silakan tunggu 1 menit.',
});

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 180,
  message: 'Terlalu banyak permintaan ke server. Silakan coba sesaat lagi.',
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      database: 'connected',
      service: 'KasirKu API',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: 'degraded',
      database: 'disconnected',
      service: 'KasirKu API',
      timestamp: new Date().toISOString(),
    });
  }
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/products', apiLimiter, productRoutes);
app.use('/api/transactions', apiLimiter, transactionRoutes);
app.use('/api/reports', apiLimiter, reportRoutes);

// Handler 404 khusus endpoint /api/*
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

const server = app.listen(PORT, () => {
  console.log(`Server KasirKu berjalan di http://localhost:${PORT}`);
});

function gracefulShutdown(signal) {
  console.log(`\nMenerima sinyal ${signal}, menutup server dan koneksi database...`);
  server.close(async () => {
    await pool.end().catch(() => { });
    process.exit(0);
  });
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

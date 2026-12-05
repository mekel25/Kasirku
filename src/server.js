const express = require('express');
const cors = require('cors');
const path = require('path');

const env = require('./config/env');
const { pool } = require('./db');
const { createRateLimiter, securityHeaders } = require('./middleware/security');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const transactionRoutes = require('./routes/transactions');
const reportRoutes = require('./routes/reports');

const app = express();

app.disable('x-powered-by');
app.use(securityHeaders);

app.use(
  cors({
    origin: env.corsOrigins || true,
    credentials: true,
  })
);
app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

const authLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Terlalu banyak percobaan masuk atau daftar. Silakan tunggu 1 menit.',
});

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 180,
  message: 'Terlalu banyak permintaan ke server. Silakan coba sesaat lagi.',
});

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({
      status: 'ok',
      database: 'connected',
      service: 'KasirKu API',
      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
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

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Menangkap JSON tidak valid dari express.json tanpa membocorkan stack trace server
app.use((err, _req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Format data JSON tidak valid.' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Ukuran data melebihi batas maksimum.' });
  }
  return next(err);
});

if (require.main === module) {
  const server = app.listen(env.port, () => {
    console.log(`Server KasirKu berjalan di http://localhost:${env.port}`);
  });

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.error(
        `Port ${env.port} sedang digunakan oleh proses lain (kemungkinan server KasirKu sudah menyala di terminal lain).`
      );
      console.error(
        `Langsung buka http://localhost:${env.port} di browser, atau matikan terminal lama sebelum menjalankan npm start lagi.`
      );
      process.exit(1);
    }
    console.error('Gagal menjalankan server:', err.message);
    process.exit(1);
  });
}

module.exports = app;

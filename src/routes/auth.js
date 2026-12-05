const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signUserToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      businessName: user.business_name,
      fullName: user.full_name,
    },
    env.jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: env.jwtExpiresIn,
    }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { businessName, fullName, email, password } = req.body || {};

    if (
      typeof businessName !== 'string' ||
      typeof fullName !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !businessName.trim() ||
      !fullName.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ error: 'Semua kolom wajib diisi.' });
    }

    const normalizedEmail = email.trim().toLowerCase().slice(0, 254);
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Format email tidak valid.' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Kata sandi harus terdiri dari 6 hingga 128 karakter.' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email sudah terdaftar. Silakan masuk ke akun Anda.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (business_name, full_name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, business_name, full_name, email, created_at`,
      [businessName.trim().slice(0, 150), fullName.trim().slice(0, 150), normalizedEmail, passwordHash]
    );

    const user = result.rows[0];
    const token = signUserToken(user);

    return res.status(201).json({
      message: 'Registrasi berhasil.',
      token,
      user: {
        id: user.id,
        businessName: user.business_name,
        fullName: user.full_name,
        email: user.email,
      },
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email sudah terdaftar. Silakan masuk ke akun Anda.' });
    }
    console.error('Register error:', err.message);
    return res.status(500).json({ error: 'Terjadi kendala saat mendaftarkan akun.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password ||
      password.length > 128
    ) {
      return res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' });
    }

    const normalizedEmail = email.trim().toLowerCase().slice(0, 254);
    const result = await pool.query(
      'SELECT id, business_name, full_name, email, password_hash FROM users WHERE email = $1',
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Email atau kata sandi salah.' });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Email atau kata sandi salah.' });
    }

    const token = signUserToken(user);

    return res.json({
      token,
      user: {
        id: user.id,
        businessName: user.business_name,
        fullName: user.full_name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ error: 'Terjadi kendala saat memproses masuk akun.' });
  }
});

router.get('/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, business_name, full_name, email, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    }
    const u = result.rows[0];
    return res.json({
      id: u.id,
      businessName: u.business_name,
      fullName: u.full_name,
      email: u.email,
      createdAt: u.created_at,
    });
  } catch {
    return res.status(500).json({ error: 'Gagal memuat profil pengguna.' });
  }
});

module.exports = router;

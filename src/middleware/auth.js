const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { isValidUuid } = require('../utils/helpers');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Akses ditolak. Token masuk tidak ditemukan.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Akses ditolak. Token masuk tidak ditemukan.' });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    if (!decoded || !isValidUuid(decoded.id)) {
      return res.status(403).json({ error: 'Token sesi tidak valid.' });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(403).json({ error: 'Sesi masuk tidak valid atau telah berakhir.' });
  }
}

module.exports = { authenticateToken };

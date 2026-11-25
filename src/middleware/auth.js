const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Akses ditolak. Token login tidak ditemukan.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, businessName, fullName }
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Sesi login tidak valid atau telah kedaluwarsa.' });
  }
}

module.exports = { authenticateToken };

/**
 * Middleware Rate Limiter ringan berbasis memori (tanpa dependensi eksternal tambahan)
 * untuk mencegah brute-force pada endpoint autentikasi dan spam API.
 */
function createRateLimiter({ windowMs = 60 * 1000, max = 30, message = 'Terlalu banyak permintaan, coba lagi nanti.' } = {}) {
  const hits = new Map();

  // Bersihkan entri kedaluwarsa secara berkala
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) {
        hits.delete(key);
      }
    }
  }, windowMs);

  if (timer.unref) timer.unref();

  return function rateLimiterMiddleware(req, res, next) {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(ip, entry);
    }

    entry.count += 1;
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - entry.count)));

    if (entry.count > max) {
      return res.status(429).json({ error: message });
    }

    next();
  };
}

/**
 * Middleware Security Headers (setara Helmet dasar)
 */
function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  next();
}

module.exports = {
  createRateLimiter,
  securityHeaders,
};

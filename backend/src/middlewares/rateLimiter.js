const rateLimit = require('express-rate-limit');
const env = require('../config/env');

/**
 * General API rate limiter - protects the REST API (used by both the
 * admin panel and any future public API consumers).
 */
const apiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'So\'rovlar soni chegaradan oshdi, birozdan so\'ng qayta urinib ko\'ring' },
});

/**
 * Stricter limiter for the login endpoint to slow down brute-force attempts.
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Ko\'p urinishlar. 15 daqiqadan so\'ng qayta urinib ko\'ring' },
});

module.exports = { apiLimiter, loginLimiter };

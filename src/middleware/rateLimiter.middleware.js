'use strict';

/**
 * Rate Limiter Middleware untuk DropID.
 * Menggunakan express-rate-limit dengan in-memory store.
 *
 * CATATAN: Untuk production dengan multiple server instance,
 * ganti store dengan Redis store (tech debt item TD-005).
 *
 * @module middleware/rateLimiter
 */

const rateLimit = require('express-rate-limit');
const env = require('../config/env');
const { logger } = require('../config/logger');

/**
 * Handler yang dipanggil saat rate limit terlampaui.
 * Log event untuk monitoring.
 *
 * @param {import('express').Request} req - Express request
 * @param {import('express').Response} res - Express response
 */
function onRateLimitExceeded(req, res) {
  logger.warn('Rate limit terlampaui', {
    requestId: req.id,
    ip: req.ip,
    path: req.path,
    method: req.method,
    userAgent: req.get('user-agent'),
  });

  return res.status(429).json({
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Terlalu banyak request. Coba lagi dalam beberapa saat.',
      requestId: req.id,
      timestamp: new Date().toISOString(),
    },
  });
}

/**
 * Rate limiter umum untuk semua endpoint API.
 * Default: 100 request per 60 detik per IP.
 *
 * @type {import('express').RequestHandler}
 */
const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: 'draft-7', // Gunakan RateLimit-* headers standar terbaru
  legacyHeaders: false,
  handler: onRateLimitExceeded,
  skip: (req) => req.path === '/health', // Skip health check
  keyGenerator: (req) => req.ip,
});

/**
 * Rate limiter ketat untuk endpoint login.
 * Default: 5 request per 15 menit per IP.
 * Melindungi dari brute force attack.
 *
 * @type {import('express').RequestHandler}
 */
const loginRateLimiter = rateLimit({
  windowMs: env.LOGIN_RATE_LIMIT_WINDOW_MS,
  max: env.LOGIN_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Login rate limit terlampaui — kemungkinan brute force', {
      requestId: req.id,
      ip: req.ip,
      path: req.path,
      userAgent: req.get('user-agent'),
      // SECURITY: Jangan log body (bisa berisi password)
    });

    return res.status(429).json({
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: `Terlalu banyak percobaan login. Coba lagi setelah ${Math.ceil(env.LOGIN_RATE_LIMIT_WINDOW_MS / 60000)} menit.`,
        requestId: req.id,
        timestamp: new Date().toISOString(),
      },
    });
  },
  keyGenerator: (req) => req.ip,
});

/**
 * Rate limiter untuk endpoint payment (anti-fraud).
 * 5 request per menit per IP.
 *
 * @type {import('express').RequestHandler}
 */
const paymentRateLimiter = rateLimit({
  windowMs: 60000, // 1 menit
  max: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: onRateLimitExceeded,
  keyGenerator: (req) => req.ip,
});

/**
 * Rate limiter untuk endpoint order submission (anti-spam).
 * 10 request per menit per IP.
 *
 * @type {import('express').RequestHandler}
 */
const orderRateLimiter = rateLimit({
  windowMs: 60000, // 1 menit
  max: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: onRateLimitExceeded,
  keyGenerator: (req) => req.ip,
});

module.exports = {
  globalRateLimiter,
  loginRateLimiter,
  paymentRateLimiter,
  orderRateLimiter,
};

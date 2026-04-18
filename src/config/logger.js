'use strict';

/**
 * Winston Structured Logger untuk DropID.
 *
 * Features:
 * - JSON format untuk production (machine-readable)
 * - Pretty format untuk development (human-readable)
 * - Log levels: error, warn, info, http, debug
 * - Audit logger terpisah untuk event keamanan
 * - Tidak pernah log sensitive data (password, token, API key)
 *
 * @module config/logger
 */

const { createLogger, format, transports } = require('winston');
const env = require('./env');

const { combine, timestamp, errors, json, colorize, printf, metadata } = format;

/** Format untuk development — lebih mudah dibaca */
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ timestamp, level, message, ...meta }) => {
    const metaStr = Object.keys(meta).length
      ? '\n  ' + JSON.stringify(meta, null, 2).replace(/\n/g, '\n  ')
      : '';
    return `[${timestamp}] ${level}: ${message}${metaStr}`;
  }),
);

/** Format untuk production — JSON structured */
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  metadata({ fillExcept: ['message', 'level', 'timestamp', 'label'] }),
  json(),
);

/** Tentukan transport berdasarkan environment */
const loggerTransports = [];

if (env.NODE_ENV === 'test') {
  // Tidak ada output saat testing (silent)
  loggerTransports.push(new transports.Console({ silent: true }));
} else if (env.NODE_ENV === 'development') {
  loggerTransports.push(new transports.Console({ format: devFormat }));
} else {
  // Production/Staging: JSON ke stdout (akan di-forward oleh PM2/Docker)
  loggerTransports.push(new transports.Console({ format: prodFormat }));
}

/**
 * Logger utama aplikasi.
 * Gunakan: logger.info/warn/error/debug('pesan', { metadata })
 */
const logger = createLogger({
  level: env.LOG_LEVEL,
  defaultMeta: {
    service: 'dropid-api',
    env: env.NODE_ENV,
    version: '1.0.0',
  },
  transports: loggerTransports,
  // Tangkap uncaught exception & unhandled rejection
  exceptionHandlers: [new transports.Console({ format: prodFormat })],
  rejectionHandlers: [new transports.Console({ format: prodFormat })],
});

/**
 * Audit logger khusus untuk event keamanan.
 * Event yang harus di-audit:
 * - Login sukses / gagal
 * - Logout
 * - Perubahan konfigurasi (API keys, dll.)
 * - Akses endpoint sensitif yang gagal karena RBAC
 * - Webhook signature invalid
 *
 * @type {import('winston').Logger}
 */
const auditLogger = createLogger({
  level: 'info',
  defaultMeta: {
    service: 'dropid-audit',
    env: env.NODE_ENV,
    type: 'audit',
  },
  format: env.NODE_ENV === 'development' ? devFormat : prodFormat,
  transports: loggerTransports,
});

/**
 * HTTP Request logger yang aman — tidak log sensitive headers.
 *
 * @param {import('express').Request} req - Express request
 * @param {import('express').Response} res - Express response
 * @param {number} durationMs - Durasi request dalam milliseconds
 */
function logHttpRequest(req, res, durationMs) {
  // Tidak pernah log Authorization header atau cookie content
  logger.http('HTTP Request', {
    method: req.method,
    path: req.path,
    query: req.query,
    statusCode: res.statusCode,
    durationMs,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    requestId: req.id,
  });
}

module.exports = { logger, auditLogger, logHttpRequest };

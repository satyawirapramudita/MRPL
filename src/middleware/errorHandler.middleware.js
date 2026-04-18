'use strict';

/**
 * Global Error Handler Middleware untuk DropID.
 * Wajib didaftarkan sebagai middleware TERAKHIR di Express.
 *
 * Membedakan:
 * - Operational errors (AppError) → dikembalikan ke client dengan format standar
 * - Programmer errors (bug, TypeError, dll.) → di-log penuh + return 500 generic
 *
 * SECURITY: Tidak pernah mengekspos stack trace, pesan error internal,
 * atau nama tabel/kolom ke client di environment production.
 *
 * @module middleware/errorHandler
 */

const { AppError } = require('../utils/errors');
const { sendError } = require('../utils/response');
const { logger } = require('../config/logger');
const env = require('../config/env');

/**
 * Express global error handler.
 * Signature 4 parameter (err, req, res, next) adalah konvensi Express.
 *
 * @param {Error} err - Error yang dilempar
 * @param {import('express').Request} req - Express request
 * @param {import('express').Response} res - Express response
 * @param {import('express').NextFunction} next - Express next (tidak digunakan, tapi wajib ada)
 * @returns {void}
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const requestId = req.id;

  if (err instanceof AppError) {
    // ── Operational Error (sudah ditangani, kirim ke client) ──
    logger.warn('Operational error', {
      requestId,
      errorCode: err.code,
      statusCode: err.statusCode,
      message: err.message,
      path: req.path,
      method: req.method,
    });

    return sendError(res, {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      details: err.details || [],
      requestId,
    });
  }

  // ── Programmer / Unexpected Error (bug) ──
  // Log full error termasuk stack trace
  logger.error('Unexpected error — programmer error atau bug', {
    requestId,
    errorName: err.name,
    errorMessage: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
  });

  // SECURITY: Di production, jangan ekspos detail error ke client
  const isProduction = env.NODE_ENV === 'production';

  return sendError(res, {
    statusCode: 500,
    code: 'INTERNAL_SERVER_ERROR',
    message: isProduction
      ? 'Terjadi kesalahan internal. Tim kami sudah diberitahu. Coba lagi nanti.'
      : `[DEV] ${err.message}`, // Hanya di development
    requestId,
  });
}

/**
 * 404 Not Found Handler — dipasang setelah semua route.
 *
 * @param {import('express').Request} req - Express request
 * @param {import('express').Response} res - Express response
 * @returns {void}
 */
function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    code: 'ROUTE_NOT_FOUND',
    message: `Route ${req.method} ${req.path} tidak ditemukan`,
    requestId: req.id,
  });
}

module.exports = { errorHandler, notFoundHandler };

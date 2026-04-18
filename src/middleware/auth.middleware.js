'use strict';

/**
 * JWT Authentication Middleware untuk DropID.
 * Memverifikasi Bearer token di Authorization header.
 *
 * @module middleware/auth
 */

const { verifyAccessToken } = require('../utils/crypto');
const { UnauthorizedError } = require('../utils/errors');
const { logger } = require('../config/logger');

/**
 * Middleware untuk memverifikasi JWT access token.
 * Menyimpan payload token di req.user untuk digunakan oleh handler berikutnya.
 *
 * @param {import('express').Request} req - Express request
 * @param {import('express').Response} res - Express response
 * @param {import('express').NextFunction} next - Express next
 * @returns {void}
 * @throws {UnauthorizedError} Jika token tidak ada, tidak valid, atau kadaluarsa
 */
function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    // Validasi format Authorization header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Authorization header diperlukan (format: Bearer <token>)');
    }

    const token = authHeader.slice(7); // Ambil token setelah "Bearer "

    if (!token) {
      throw new UnauthorizedError('Token tidak boleh kosong');
    }

    // Verifikasi JWT — lempar error jika invalid/expired
    const payload = verifyAccessToken(token);

    // Simpan payload ke request untuk digunakan oleh middleware/handler berikutnya
    req.user = {
      id: payload.sub,
      role: payload.role,
    };

    logger.debug('JWT terverifikasi', {
      requestId: req.id,
      userId: req.user.id,
      role: req.user.role,
      path: req.path,
    });

    return next();
  } catch (err) {
    // Bedakan antara JWT error dan error lainnya
    if (err.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token sudah kadaluarsa. Silakan refresh token Anda.'));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new UnauthorizedError('Token tidak valid'));
    }
    if (err.name === 'NotBeforeError') {
      return next(new UnauthorizedError('Token belum aktif'));
    }

    // Jika sudah UnauthorizedError, teruskan langsung
    return next(err);
  }
}

module.exports = { authenticate };

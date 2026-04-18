'use strict';

/**
 * Auth Controller untuk DropID.
 * Lapisan HTTP handler — bertanggung jawab atas request/response lifecycle.
 * Business logic ada di auth.service.js, bukan di sini.
 *
 * @module modules/auth/auth.controller
 */

const authService = require('./auth.service');
const { loginSchema, refreshTokenSchema, validate } = require('./auth.validation');
const { sendSuccess } = require('../../utils/response');
const { logger } = require('../../config/logger');

/**
 * Handler untuk POST /api/v1/auth/login.
 *
 * @param {import('express').Request} req - Express request
 * @param {import('express').Response} res - Express response
 * @param {import('express').NextFunction} next - Express next
 * @returns {Promise<void>}
 */
async function login(req, res, next) {
  try {
    // Validasi input — lempar ValidationError jika gagal
    const credentials = validate(loginSchema, req.body);
    const ipAddress = req.ip;
    const userAgent = req.get('user-agent');

    const tokens = await authService.login(credentials, ipAddress, userAgent);

    // Set refresh token sebagai httpOnly cookie (lebih aman dari localStorage)
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,          // Tidak dapat diakses oleh JavaScript
      secure: process.env.NODE_ENV === 'production', // HTTPS only di production
      sameSite: 'strict',      // Proteksi CSRF
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari dalam ms
      path: '/api/v1/auth',    // Cookie hanya dikirim ke path auth
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Login berhasil',
      data: {
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
        tokenType: 'Bearer',
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Handler untuk POST /api/v1/auth/refresh.
 * Menerima refresh token dari httpOnly cookie atau request body.
 *
 * @param {import('express').Request} req - Express request
 * @param {import('express').Response} res - Express response
 * @param {import('express').NextFunction} next - Express next
 * @returns {Promise<void>}
 */
async function refresh(req, res, next) {
  try {
    // Ambil refresh token dari cookie (prioritas) atau body
    const rawRefreshToken =
      req.cookies?.refreshToken || req.body?.refreshToken;

    if (!rawRefreshToken) {
      // Validasi manual jika dari body
      validate(refreshTokenSchema, req.body);
      return; // Tidak akan dicapai karena validate lempar error
    }

    const ipAddress = req.ip;
    const userAgent = req.get('user-agent');

    const tokens = await authService.refreshAccessToken(
      rawRefreshToken,
      ipAddress,
      userAgent,
    );

    // Update cookie dengan token baru (rotasi)
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/v1/auth',
    });

    return sendSuccess(res, {
      statusCode: 200,
      data: {
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
        tokenType: 'Bearer',
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Handler untuk POST /api/v1/auth/logout.
 * Memerlukan autentikasi (JWT valid).
 *
 * @param {import('express').Request} req - Express request
 * @param {import('express').Response} res - Express response
 * @param {import('express').NextFunction} next - Express next
 * @returns {Promise<void>}
 */
async function logout(req, res, next) {
  try {
    const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const userId = req.user?.id;
    const ipAddress = req.ip;

    if (rawRefreshToken) {
      await authService.logout(rawRefreshToken, userId, ipAddress);
    }

    // Hapus cookie
    res.clearCookie('refreshToken', { path: '/api/v1/auth' });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logout berhasil',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { login, refresh, logout };

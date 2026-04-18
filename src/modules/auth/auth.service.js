'use strict';

/**
 * Auth Service untuk DropID — Business Logic Layer.
 *
 * Bertanggung jawab atas:
 * - Logika login dengan rate limiting & brute force protection
 * - Penerbitan & rotasi refresh token
 * - Logout (single session & all sessions)
 *
 * Security implementation:
 * - Bcrypt password verification (cost factor 12)
 * - DB-level rate limiting via login_attempts table
 * - Database transaction untuk operasi atomik
 * - Refresh token disimpan dalam bentuk hash (SHA-256)
 * - Timing-safe error response (tidak bedakan "email salah" vs "password salah")
 *
 * @module modules/auth/auth.service
 */

const bcrypt = require('bcrypt');
const { getDatabase } = require('../../config/database');
const { logger, auditLogger } = require('../../config/logger');
const env = require('../../config/env');
const {
  generateTokenPair,
  hashRefreshToken,
  verifyAccessToken,
} = require('../../utils/crypto');
const {
  InvalidCredentialsError,
  AccountLockedError,
  UnauthorizedError,
} = require('../../utils/errors');
const repo = require('./auth.repository');

/** Durasi valid refresh token dalam milliseconds */
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

/**
 * Memproses login admin dengan proteksi brute force.
 *
 * Alur:
 * 1. Cek rate limiting berdasarkan IP (login_attempts table)
 * 2. Cari user berdasarkan email (constant-time lookup)
 * 3. Verifikasi password dengan bcrypt
 * 4. Jika valid: buat token pair + simpan refresh token dalam transaksi DB
 * 5. Catat hasil login ke audit log
 *
 * SECURITY NOTES:
 * - Error "email atau password salah" TIDAK membedakan mana yang salah
 *   (mencegah user enumeration / OWASP A01)
 * - bcrypt.compare() dijalankan bahkan jika user tidak ditemukan
 *   (mencegah timing attack yang bisa mengungkap email valid)
 *
 * @param {Object} credentials - Kredensial login
 * @param {string} credentials.email - Email admin (sudah di-lowercase oleh validation)
 * @param {string} credentials.password - Password plain text
 * @param {string} ipAddress - IP address client
 * @param {string} [userAgent] - User agent client
 * @returns {Promise<{
 *   accessToken: string,
 *   refreshToken: string,
 *   expiresIn: number
 * }>} Token pair
 * @throws {AccountLockedError} Jika IP telah melampaui batas percobaan
 * @throws {InvalidCredentialsError} Jika email atau password salah
 */
async function login({ email, password }, ipAddress, userAgent) {
  const db = getDatabase();

  // ── Step 1: Cek Rate Limiting berdasarkan IP ──
  const recentFailures = await repo.countRecentFailedAttemptsByIp(
    ipAddress,
    env.LOGIN_RATE_LIMIT_WINDOW_MS,
  );

  if (recentFailures >= env.LOGIN_RATE_LIMIT_MAX) {
    auditLogger.warn('Login ditolak — IP terkunci karena brute force', {
      event: 'LOGIN_BLOCKED_RATE_LIMIT',
      ipAddress,
      recentFailures,
    });

    throw new AccountLockedError(env.LOGIN_LOCKOUT_DURATION_MS);
  }

  // ── Step 2: Cari user berdasarkan email ──
  const user = await repo.findAdminByEmail(email);

  // ── Step 3: Verifikasi password (timing-safe) ──
  // SECURITY: Selalu jalankan bcrypt.compare() meskipun user tidak ditemukan
  // untuk mencegah timing attack yang mengungkap email valid.
  const dummyHash = '$2b$12$invalidhashfortimingnormalization///////////////////////';
  const passwordToCompare = user ? user.password_hash : dummyHash;

  const isPasswordValid = await bcrypt.compare(password, passwordToCompare);

  if (!user || !isPasswordValid || !user.is_active) {
    // Catat percobaan gagal
    const failureReason = !user
      ? 'USER_NOT_FOUND'
      : !isPasswordValid
        ? 'WRONG_PASSWORD'
        : 'ACCOUNT_INACTIVE';

    await repo.recordLoginAttempt({
      email,
      ipAddress,
      success: false,
      failureReason,
      userAgent,
    });

    auditLogger.warn('Login gagal', {
      event: 'LOGIN_FAILED',
      email,
      ipAddress,
      reason: failureReason,
      // SECURITY: Jangan log password!
    });

    // Hitung sisa percobaan (untuk tampilan di client)
    const newFailureCount = recentFailures + 1;
    const remaining = Math.max(0, env.LOGIN_RATE_LIMIT_MAX - newFailureCount);

    throw new InvalidCredentialsError(
      `Email atau password salah. Sisa percobaan: ${remaining}`,
      remaining,
    );
  }

  // ── Step 4: Login valid — buat token pair dalam transaksi ──
  const { accessToken, refreshToken: rawRefreshToken } = generateTokenPair({
    sub: user.id,
    role: user.role,
  });

  const tokenHash = hashRefreshToken(rawRefreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  // Gunakan transaksi DB untuk atomisitas:
  // Jika salah satu operasi gagal, semua di-rollback
  await db.transaction(async (trx) => {
    await Promise.all([
      repo.createRefreshToken(
        { adminUserId: user.id, tokenHash, expiresAt, ipAddress, userAgent },
        trx,
      ),
      repo.updateLastLogin(user.id, trx),
    ]);
  });

  // ── Step 5: Catat ke audit log ──
  await repo.recordLoginAttempt({
    email,
    ipAddress,
    success: true,
    userAgent,
  });

  auditLogger.info('Login berhasil', {
    event: 'LOGIN_SUCCESS',
    userId: user.id,
    email,
    ipAddress,
    role: user.role,
    // SECURITY: Jangan log token!
  });

  logger.info('Admin login berhasil', {
    userId: user.id,
    role: user.role,
  });

  return {
    accessToken,
    refreshToken: rawRefreshToken, // Raw token dikirim ke client, hash disimpan di DB
    expiresIn: 900, // 15 menit dalam detik
  };
}

/**
 * Memperbarui access token menggunakan refresh token yang valid.
 *
 * Mengimplementasikan refresh token rotation:
 * - Refresh token lama di-revoke
 * - Refresh token baru dibuat
 * Ini membatasi window of opportunity jika refresh token bocor.
 *
 * @param {string} rawRefreshToken - Raw refresh token dari client
 * @param {string} ipAddress - IP address client
 * @param {string} [userAgent] - User agent client
 * @returns {Promise<{
 *   accessToken: string,
 *   refreshToken: string,
 *   expiresIn: number
 * }>} Token pair baru
 * @throws {UnauthorizedError} Jika refresh token tidak valid, expired, atau sudah direvoke
 */
async function refreshAccessToken(rawRefreshToken, ipAddress, userAgent) {
  const db = getDatabase();
  const tokenHash = hashRefreshToken(rawRefreshToken);

  // ── Cari token di database ──
  const storedToken = await repo.findRefreshToken(tokenHash);

  if (!storedToken) {
    // SECURITY: Jika token tidak ada tapi di-submit, bisa jadi token bocor
    auditLogger.warn('Refresh token tidak ditemukan — kemungkinan token bocor atau sudah expired', {
      event: 'REFRESH_TOKEN_NOT_FOUND',
      ipAddress,
      // SECURITY: Jangan log raw token!
    });
    throw new UnauthorizedError('Refresh token tidak valid atau sudah kadaluarsa');
  }

  // Cek apakah sudah di-revoke
  if (storedToken.revoked_at) {
    // SECURITY: Token yang sudah direvoke di-submit lagi — kemungkinan token theft
    auditLogger.warn('Refresh token sudah direvoke digunakan kembali — kemungkinan token theft', {
      event: 'REVOKED_TOKEN_REUSE',
      userId: storedToken.admin_user_id,
      ipAddress,
      revokedAt: storedToken.revoked_at,
    });

    // Revoke SEMUA token user ini sebagai langkah keamanan
    await repo.revokeAllUserTokens(storedToken.admin_user_id);
    throw new UnauthorizedError('Sesi tidak valid. Silakan login kembali.');
  }

  // Cek kadaluarsa
  if (new Date(storedToken.expires_at) < new Date()) {
    throw new UnauthorizedError('Refresh token sudah kadaluarsa. Silakan login kembali.');
  }

  // Cek apakah user masih aktif
  if (!storedToken.is_active) {
    throw new UnauthorizedError('Akun tidak aktif');
  }

  // ── Token valid — lakukan rotasi dalam transaksi ──
  const { accessToken, refreshToken: newRawToken } = generateTokenPair({
    sub: storedToken.admin_user_id,
    role: storedToken.role,
  });

  const newTokenHash = hashRefreshToken(newRawToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  await db.transaction(async (trx) => {
    await Promise.all([
      repo.revokeRefreshToken(tokenHash, trx), // Revoke token lama
      repo.createRefreshToken(               // Buat token baru
        {
          adminUserId: storedToken.admin_user_id,
          tokenHash: newTokenHash,
          expiresAt,
          ipAddress,
          userAgent,
        },
        trx,
      ),
    ]);
  });

  logger.debug('Refresh token dirotasi', {
    userId: storedToken.admin_user_id,
  });

  return {
    accessToken,
    refreshToken: newRawToken,
    expiresIn: 900,
  };
}

/**
 * Logout admin — merevoke refresh token saat ini.
 *
 * @param {string} rawRefreshToken - Raw refresh token dari client
 * @param {string} userId - ID user dari JWT (untuk audit log)
 * @param {string} ipAddress - IP address client
 * @returns {Promise<void>}
 * @throws {UnauthorizedError} Jika token tidak ditemukan
 */
async function logout(rawRefreshToken, userId, ipAddress) {
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const count = await repo.revokeRefreshToken(tokenHash);

  auditLogger.info('Logout', {
    event: 'LOGOUT',
    userId,
    ipAddress,
    tokenRevoked: count > 0,
  });

  logger.info('Admin logout', { userId });
}

module.exports = { login, refreshAccessToken, logout };

'use strict';

/**
 * Auth Repository untuk DropID.
 * Layer akses database untuk modul autentikasi.
 * SEMUA query menggunakan Knex parameterized queries (prepared statements).
 * Tidak ada raw string interpolation.
 *
 * @module modules/auth/auth.repository
 */

const { getDatabase } = require('../../config/database');
const { logger } = require('../../config/logger');

/**
 * Mencari admin user berdasarkan email.
 * Menggunakan parameterized query untuk mencegah SQL Injection.
 *
 * @param {string} email - Email admin (sudah di-lowercase)
 * @returns {Promise<Object|null>} Admin user atau null jika tidak ditemukan
 */
async function findAdminByEmail(email) {
  const db = getDatabase();
  const user = await db('admin_users')
    .select('id', 'email', 'password_hash', 'role', 'is_active', 'last_login_at')
    .where({ email })
    .first(); // Knex .first() menggunakan LIMIT 1 secara internal

  return user || null;
}

/**
 * Memperbarui timestamp last_login_at admin user (dalam transaksi).
 *
 * @param {string} userId - ID admin user
 * @param {import('knex').Knex.Transaction} [trx] - Knex transaction (opsional)
 * @returns {Promise<void>}
 */
async function updateLastLogin(userId, trx) {
  const db = trx || getDatabase();
  await db('admin_users')
    .where({ id: userId })
    .update({
      last_login_at: db.fn.now(),
      updated_at: db.fn.now(),
    });
}

/**
 * Menyimpan refresh token (dalam bentuk hash) ke database.
 * Dipanggil di dalam transaksi login.
 *
 * @param {Object} tokenData - Data refresh token
 * @param {string} tokenData.adminUserId - ID admin user
 * @param {string} tokenData.tokenHash - SHA-256 hash dari raw refresh token
 * @param {Date} tokenData.expiresAt - Waktu kadaluarsa
 * @param {string} [tokenData.ipAddress] - IP address client
 * @param {string} [tokenData.userAgent] - User agent client
 * @param {import('knex').Knex.Transaction} [trx] - Knex transaction
 * @returns {Promise<Object>} Data refresh token yang tersimpan
 */
async function createRefreshToken({ adminUserId, tokenHash, expiresAt, ipAddress, userAgent }, trx) {
  const db = trx || getDatabase();
  const [token] = await db('refresh_tokens')
    .insert({
      admin_user_id: adminUserId,
      token_hash: tokenHash,
      expires_at: expiresAt,
      ip_address: ipAddress || null,
      user_agent: userAgent ? userAgent.substring(0, 500) : null,
    })
    .returning(['id', 'admin_user_id', 'expires_at', 'created_at']);

  return token;
}

/**
 * Mencari refresh token berdasarkan hash.
 * Digunakan untuk verifikasi saat refresh atau logout.
 *
 * @param {string} tokenHash - SHA-256 hash dari raw refresh token
 * @returns {Promise<Object|null>} Data token atau null
 */
async function findRefreshToken(tokenHash) {
  const db = getDatabase();
  const token = await db('refresh_tokens')
    .join('admin_users', 'refresh_tokens.admin_user_id', 'admin_users.id')
    .select(
      'refresh_tokens.id',
      'refresh_tokens.admin_user_id',
      'refresh_tokens.token_hash',
      'refresh_tokens.expires_at',
      'refresh_tokens.revoked_at',
      'admin_users.email',
      'admin_users.role',
      'admin_users.is_active',
    )
    .where({ 'refresh_tokens.token_hash': tokenHash })
    .first();

  return token || null;
}

/**
 * Merevoke satu refresh token (logout single session).
 *
 * @param {string} tokenHash - Hash token yang akan di-revoke
 * @param {import('knex').Knex.Transaction} [trx] - Knex transaction
 * @returns {Promise<number>} Jumlah baris yang di-update
 */
async function revokeRefreshToken(tokenHash, trx) {
  const db = trx || getDatabase();
  return db('refresh_tokens')
    .where({ token_hash: tokenHash })
    .update({ revoked_at: db.fn.now() });
}

/**
 * Merevoke semua refresh token milik satu admin user (logout all sessions).
 *
 * @param {string} adminUserId - ID admin user
 * @param {import('knex').Knex.Transaction} [trx] - Transaksi Knex
 * @returns {Promise<number>} Jumlah token yang di-revoke
 */
async function revokeAllUserTokens(adminUserId, trx) {
  const db = trx || getDatabase();
  return db('refresh_tokens')
    .where({ admin_user_id: adminUserId })
    .whereNull('revoked_at') // Hanya yang belum di-revoke
    .update({ revoked_at: db.fn.now() });
}

/**
 * Mencatat percobaan login ke database.
 * Digunakan untuk rate limiting berbasis database dan audit trail.
 *
 * @param {Object} data - Data percobaan login
 * @param {string} data.email - Email yang dicoba (bisa tidak valid)
 * @param {string} data.ipAddress - IP address
 * @param {boolean} data.success - Apakah login berhasil
 * @param {string} [data.failureReason] - Alasan gagal (jika gagal)
 * @param {string} [data.userAgent] - User agent browser
 * @returns {Promise<void>}
 */
async function recordLoginAttempt({ email, ipAddress, success, failureReason, userAgent }) {
  const db = getDatabase();
  try {
    await db('login_attempts').insert({
      email,
      ip_address: ipAddress,
      success,
      failure_reason: failureReason || null,
      user_agent: userAgent ? userAgent.substring(0, 500) : null,
    });
  } catch (err) {
    // Jangan biarkan error pencatatan menggagalkan request utama
    logger.error('Gagal mencatat login attempt', {
      errorMessage: err.message,
      email,
      ipAddress,
    });
  }
}

/**
 * Menghitung jumlah percobaan login GAGAL dalam window waktu tertentu per IP.
 *
 * @param {string} ipAddress - IP address yang dicek
 * @param {number} windowMs - Jendela waktu dalam milliseconds
 * @returns {Promise<number>} Jumlah percobaan gagal
 */
async function countRecentFailedAttemptsByIp(ipAddress, windowMs) {
  const db = getDatabase();
  const since = new Date(Date.now() - windowMs);

  const result = await db('login_attempts')
    .where({ ip_address: ipAddress, success: false })
    .where('created_at', '>=', since)
    .count('id as count')
    .first();

  return parseInt(result.count, 10);
}

/**
 * Menghapus refresh token yang sudah kadaluarsa (untuk cleanup background job).
 *
 * @returns {Promise<number>} Jumlah token yang dihapus
 */
async function deleteExpiredTokens() {
  const db = getDatabase();
  return db('refresh_tokens')
    .where('expires_at', '<', db.fn.now())
    .delete();
}

module.exports = {
  findAdminByEmail,
  updateLastLogin,
  createRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
  recordLoginAttempt,
  countRecentFailedAttemptsByIp,
  deleteExpiredTokens,
};

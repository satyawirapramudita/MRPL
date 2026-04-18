'use strict';

/**
 * Cryptographic utilities untuk DropID.
 * - JWT generation & verification
 * - Refresh token hashing
 * - AES-256-GCM enkripsi untuk API keys tersimpan
 *
 * Security notes:
 * - JWT menggunakan HS256 dengan secret >= 32 karakter
 * - Refresh token di-hash dengan SHA-256 sebelum disimpan ke DB
 * - AES-256-GCM dengan random IV per enkripsi — authenticated encryption
 * - Tidak pernah return plaintext dari fungsi yang tidak seharusnya
 *
 * @module utils/crypto
 */

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

/** Panjang IV untuk AES-GCM (12 bytes = 96 bit, rekomendasi NIST) */
const GCM_IV_LENGTH = 12;
/** Panjang GCM authentication tag (16 bytes = 128 bit) */
const GCM_AUTH_TAG_LENGTH = 16;
/** Algoritma enkripsi untuk API keys */
const ENCRYPTION_ALGORITHM = 'aes-256-gcm';

/**
 * Membuat pasangan JWT access token + refresh token.
 *
 * @param {Object} payload - Data yang disimpan di JWT
 * @param {string} payload.sub - Subject (admin user ID)
 * @param {string} payload.role - Role pengguna
 * @returns {{ accessToken: string, refreshToken: string, refreshTokenRaw: string }}
 *   - accessToken: JWT yang dikirim ke client
 *   - refreshToken: Raw refresh token untuk disimpan di cookie
 *   - refreshTokenRaw: sama dengan refreshToken (alias)
 * @throws {Error} Jika JWT signing gagal
 */
function generateTokenPair(payload) {
  const accessToken = jwt.sign(
    { sub: payload.sub, role: payload.role, type: 'access' },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRY,
      issuer: 'dropid-api',
      audience: 'dropid-admin',
    },
  );

  // Refresh token: random bytes — lebih aman daripada JWT untuk refresh
  const refreshTokenRaw = crypto.randomBytes(64).toString('hex');

  return { accessToken, refreshToken: refreshTokenRaw, refreshTokenRaw };
}

/**
 * Memverifikasi JWT access token.
 *
 * @param {string} token - JWT access token
 * @returns {Object} Decoded payload jika valid
 * @throws {jwt.JsonWebTokenError} Token tidak valid
 * @throws {jwt.TokenExpiredError} Token sudah kadaluarsa
 */
function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    issuer: 'dropid-api',
    audience: 'dropid-admin',
  });
}

/**
 * Meng-hash refresh token dengan SHA-256 untuk penyimpanan di database.
 * Hanya hash yang disimpan, bukan plaintext token.
 *
 * @param {string} rawToken - Raw refresh token (plaintext)
 * @returns {string} SHA-256 hash dalam format hex
 */
function hashRefreshToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/**
 * Mengenkripsi teks (misal: API key Shopee/GoPay) menggunakan AES-256-GCM.
 * Menghasilkan ciphertext dengan IV dan auth tag yang di-embed.
 * Format output: iv:authTag:ciphertext (semua dalam hex)
 *
 * @param {string} plaintext - Teks yang akan dienkripsi
 * @returns {string} Encrypted string dalam format "iv:authTag:ciphertext" (hex)
 * @throws {Error} Jika enkripsi gagal
 */
function encryptApiKey(plaintext) {
  if (!plaintext || typeof plaintext !== 'string') {
    throw new Error('encryptApiKey: plaintext harus berupa string yang tidak kosong');
  }

  const key = Buffer.from(env.ENCRYPTION_KEY, 'hex');
  const iv = crypto.randomBytes(GCM_IV_LENGTH);
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  // Format: iv:authTag:ciphertext (semua hex, separator :)
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Mendekripsi API key yang dienkripsi dengan encryptApiKey().
 * Hanya boleh dipanggil di server-side runtime, tidak pernah dikembalikan ke client.
 *
 * @param {string} encryptedData - String terenkripsi dalam format "iv:authTag:ciphertext"
 * @returns {string} Plaintext API key
 * @throws {Error} Jika dekripsi gagal (data corrupt atau key salah) — GCM auth tag mismatch
 */
function decryptApiKey(encryptedData) {
  if (!encryptedData || typeof encryptedData !== 'string') {
    throw new Error('decryptApiKey: encryptedData tidak valid');
  }

  const parts = encryptedData.split(':');
  if (parts.length !== 3) {
    throw new Error('decryptApiKey: Format data terenkripsi tidak valid');
  }

  const [ivHex, authTagHex, ciphertextHex] = parts;
  const key = Buffer.from(env.ENCRYPTION_KEY, 'hex');
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const ciphertext = Buffer.from(ciphertextHex, 'hex');

  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  // Jika auth tag tidak cocok, crypto akan throw error — tamper detection
  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}

/**
 * Membuat random string untuk digunakan sebagai idempotency key.
 *
 * @param {number} [bytes=32] - Jumlah bytes random
 * @returns {string} Hex string
 */
function generateIdempotencyKey(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Membandingkan dua string secara timing-safe untuk mencegah timing attack.
 * Digunakan untuk membandingkan token/hash.
 *
 * @param {string} a - String pertama
 * @param {string} b - String kedua
 * @returns {boolean} true jika identik
 */
function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }
  if (a.length !== b.length) {
    // Berbeda panjang — pasti tidak sama, tapi tetap timing-safe
    const dummyA = Buffer.alloc(a.length);
    const dummyB = Buffer.alloc(a.length);
    crypto.timingSafeEqual(dummyA, dummyB);
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

module.exports = {
  generateTokenPair,
  verifyAccessToken,
  hashRefreshToken,
  encryptApiKey,
  decryptApiKey,
  generateIdempotencyKey,
  timingSafeEqual,
};

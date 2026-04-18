'use strict';

/**
 * Custom Error Classes untuk DropID.
 * Semua error di-extend dari AppError agar error handler bisa membedakan
 * operational errors (yang boleh dikembalikan ke client) dari
 * programmer errors (yang harus di-log dan tidak dikembalikan ke client).
 *
 * @module utils/errors
 */

/**
 * Base error class untuk semua operational errors di DropID.
 * @extends {Error}
 */
class AppError extends Error {
  /**
   * @param {string} message - Pesan error yang human-readable
   * @param {number} statusCode - HTTP status code
   * @param {string} code - Error code unik (UPPER_SNAKE_CASE)
   * @param {Array<{field: string, message: string}>} [details] - Detail error per field
   */
  constructor(message, statusCode, code, details = []) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true; // Tandai sebagai operational error

    // Capture stack trace tanpa frame constructor ini
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 400 Bad Request — Input validasi gagal
 * @extends {AppError}
 */
class ValidationError extends AppError {
  /**
   * @param {string} message - Pesan umum
   * @param {Array<{field: string, message: string}>} details - Error per field
   */
  constructor(message = 'Input tidak valid', details = []) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

/**
 * 401 Unauthorized — Tidak terautentikasi
 * @extends {AppError}
 */
class UnauthorizedError extends AppError {
  /**
   * @param {string} [message] - Pesan error
   */
  constructor(message = 'Autentikasi diperlukan') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

/**
 * 401 Unauthorized — Kredensial salah
 * @extends {AppError}
 */
class InvalidCredentialsError extends AppError {
  /**
   * @param {string} [message] - Pesan error
   * @param {number} [remainingAttempts] - Percobaan tersisa
   */
  constructor(message = 'Email atau password salah', remainingAttempts = null) {
    super(message, 401, 'INVALID_CREDENTIALS');
    if (remainingAttempts !== null) {
      this.remainingAttempts = remainingAttempts;
    }
  }
}

/**
 * 403 Forbidden — Terautentikasi tapi tidak berhak
 * @extends {AppError}
 */
class ForbiddenError extends AppError {
  /**
   * @param {string} [message] - Pesan error
   */
  constructor(message = 'Anda tidak memiliki izin untuk melakukan aksi ini') {
    super(message, 403, 'FORBIDDEN');
  }
}

/**
 * 404 Not Found — Resource tidak ditemukan
 * @extends {AppError}
 */
class NotFoundError extends AppError {
  /**
   * @param {string} resource - Nama resource (misal: 'Order', 'Product Page')
   */
  constructor(resource = 'Resource') {
    super(`${resource} tidak ditemukan`, 404, 'NOT_FOUND');
  }
}

/**
 * 409 Conflict — Resource sudah ada atau state conflict
 * @extends {AppError}
 */
class ConflictError extends AppError {
  /**
   * @param {string} message - Pesan error
   */
  constructor(message = 'Konflik data') {
    super(message, 409, 'CONFLICT');
  }
}

/**
 * 422 Unprocessable Entity — Request valid tapi tidak bisa diproses
 * @extends {AppError}
 */
class UnprocessableError extends AppError {
  /**
   * @param {string} message - Pesan error
   */
  constructor(message = 'Request tidak dapat diproses') {
    super(message, 422, 'UNPROCESSABLE');
  }
}

/**
 * 429 Too Many Requests — Rate limit terlampaui
 * @extends {AppError}
 */
class TooManyRequestsError extends AppError {
  /**
   * @param {string} [message] - Pesan error
   * @param {number} [retryAfterSeconds] - Detik hingga boleh coba lagi
   */
  constructor(message = 'Terlalu banyak request', retryAfterSeconds = null) {
    super(message, 429, 'TOO_MANY_REQUESTS');
    if (retryAfterSeconds !== null) {
      this.retryAfter = retryAfterSeconds;
    }
  }
}

/**
 * 423 Locked — Akun terkunci sementara
 * @extends {AppError}
 */
class AccountLockedError extends AppError {
  /**
   * @param {number} lockDurationMs - Durasi lockout dalam milliseconds
   */
  constructor(lockDurationMs = 900000) {
    const minutes = Math.ceil(lockDurationMs / 60000);
    super(
      `Akun terkunci karena terlalu banyak percobaan gagal. Coba lagi dalam ${minutes} menit.`,
      423,
      'ACCOUNT_LOCKED',
    );
    this.lockDurationMs = lockDurationMs;
  }
}

/**
 * 502 Bad Gateway — Layanan eksternal tidak tersedia
 * @extends {AppError}
 */
class UpstreamError extends AppError {
  /**
   * @param {string} service - Nama layanan eksternal yang gagal
   */
  constructor(service = 'Layanan eksternal') {
    super(`${service} tidak tersedia saat ini. Coba lagi dalam beberapa saat.`, 502, 'UPSTREAM_ERROR');
  }
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  InvalidCredentialsError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  UnprocessableError,
  TooManyRequestsError,
  AccountLockedError,
  UpstreamError,
};

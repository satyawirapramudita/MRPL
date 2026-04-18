'use strict';

/**
 * Response helper untuk standardisasi format API response DropID.
 * Semua response mengikuti format:
 * { success, data?, meta?, error? }
 *
 * @module utils/response
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Mengirim response sukses yang terstandarisasi.
 *
 * @param {import('express').Response} res - Express response object
 * @param {Object} options - Opsi response
 * @param {any} options.data - Data yang dikembalikan
 * @param {string} [options.message] - Pesan sukses opsional
 * @param {number} [options.statusCode=200] - HTTP status code
 * @param {Object} [options.meta] - Metadata (pagination, dll.)
 * @returns {void}
 */
function sendSuccess(res, { data, message, statusCode = 200, meta }) {
  const response = {
    success: true,
    ...(message && { message }),
    ...(data !== undefined && { data }),
    ...(meta && { meta }),
  };

  return res.status(statusCode).json(response);
}

/**
 * Mengirim response error yang terstandarisasi.
 * Tidak pernah mengekspos internal stack trace ke client.
 *
 * @param {import('express').Response} res - Express response object
 * @param {Object} options - Opsi error response
 * @param {number} options.statusCode - HTTP status code
 * @param {string} options.code - Error code (UPPER_SNAKE_CASE)
 * @param {string} options.message - Pesan error yang human-readable
 * @param {Array} [options.details=[]] - Detail error per field
 * @param {string} [options.requestId] - Request ID untuk tracing
 * @returns {void}
 */
function sendError(res, { statusCode, code, message, details = [], requestId }) {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details.length > 0 && { details }),
      requestId: requestId || uuidv4(),
      timestamp: new Date().toISOString(),
    },
  });
}

/**
 * Membuat meta pagination standar.
 *
 * @param {Object} options - Opsi pagination
 * @param {number} options.page - Halaman saat ini (1-indexed)
 * @param {number} options.limit - Jumlah item per halaman
 * @param {number} options.total - Total item keseluruhan
 * @returns {{ page: number, limit: number, total: number, totalPages: number }}
 */
function createPaginationMeta({ page, limit, total }) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

module.exports = { sendSuccess, sendError, createPaginationMeta };

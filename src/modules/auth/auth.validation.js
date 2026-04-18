'use strict';

/**
 * Zod validation schemas untuk Auth module DropID.
 * Semua input dari client WAJIB divalidasi di sini sebelum masuk ke service layer.
 *
 * OWASP A03: Input Validation — server-side, tidak bergantung pada client-side.
 *
 * @module modules/auth/auth.validation
 */

const { z } = require('zod');
const { ValidationError } = require('../../utils/errors');

/**
 * Schema validasi untuk request login.
 */
const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email wajib diisi' })
    .email('Format email tidak valid')
    .max(255, 'Email maksimal 255 karakter')
    .toLowerCase()
    .trim(),
  password: z
    .string({ required_error: 'Password wajib diisi' })
    .min(1, 'Password tidak boleh kosong')
    .max(128, 'Password maksimal 128 karakter'),
});

/**
 * Schema validasi untuk request refresh token.
 */
const refreshTokenSchema = z.object({
  refreshToken: z
    .string({ required_error: 'Refresh token wajib disertakan' })
    .min(1, 'Refresh token tidak boleh kosong')
    .max(256, 'Refresh token tidak valid'),
});

/**
 * Memvalidasi data request menggunakan Zod schema.
 * Melempar ValidationError dengan detail per-field jika gagal.
 *
 * @template T
 * @param {z.ZodSchema<T>} schema - Zod schema untuk validasi
 * @param {unknown} data - Data yang akan divalidasi
 * @returns {T} Data yang sudah tervalidasi dan di-parse
 * @throws {ValidationError} Jika validasi gagal — berisi detail error per field
 */
function validate(schema, data) {
  const result = schema.safeParse(data);

  if (!result.success) {
    const details = result.error.errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    }));

    throw new ValidationError('Input tidak valid', details);
  }

  return result.data;
}

module.exports = {
  loginSchema,
  refreshTokenSchema,
  validate,
};

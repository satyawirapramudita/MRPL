'use strict';

/**
 * Environment variable loader & validator untuk DropID.
 * Menggunakan Zod untuk validasi schema sehingga aplikasi fail-fast
 * jika variabel kritis tidak tersedia.
 *
 * @module config/env
 */

const path = require('path');
const { z } = require('zod');
require('dotenv').config({
  path: path.resolve(process.cwd(), `.env.${process.env.NODE_ENV || 'development'}`),
});

/** Zod schema untuk validasi environment variables */
const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  API_VERSION: z.string().default('v1'),

  // Database
  DATABASE_URL: z.string().url('DATABASE_URL harus berupa URL PostgreSQL yang valid'),
  DATABASE_POOL_MIN: z.coerce.number().int().nonnegative().default(2),
  DATABASE_POOL_MAX: z.coerce.number().int().positive().default(10),
  DATABASE_SSL: z.string().transform((v) => v === 'true').default('false'),

  // JWT — minimal panjang 32 karakter
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET harus minimal 32 karakter'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET harus minimal 32 karakter'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),

  // Enkripsi AES-256-GCM — 64 karakter hex = 32 bytes = 256 bit
  ENCRYPTION_KEY: z.string().length(64, 'ENCRYPTION_KEY harus tepat 64 karakter hex (256-bit)'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),
  LOGIN_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  LOGIN_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
  LOGIN_LOCKOUT_DURATION_MS: z.coerce.number().int().positive().default(900000),

  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:3000'),

  // Health Check
  HEALTH_CHECK_SECRET: z.string().min(8).optional(),

  // Log Level
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
});

/**
 * Memvalidasi dan memparse environment variables.
 * Aplikasi akan crash dengan pesan jelas jika ada yang tidak valid.
 *
 * @throws {Error} Jika validasi gagal — aplikasi tidak boleh dilanjutkan
 * @returns {z.infer<typeof envSchema>} Environment variables yang tervalidasi
 */
function validateEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.errors
      .map((e) => `  - ${e.path.join('.')}: ${e.message}`)
      .join('\n');

    console.error('❌ FATAL: Konfigurasi environment tidak valid:\n' + errors);
    console.error('\nPastikan file .env.' + (process.env.NODE_ENV || 'development') + ' sudah ada dan benar.');
    process.exit(1); // Hard fail — jangan jalankan dengan config yang salah
  }

  return result.data;
}

const env = validateEnv();

module.exports = env;

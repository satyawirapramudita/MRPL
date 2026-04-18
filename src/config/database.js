'use strict';

/**
 * Knex database connection pool untuk DropID.
 * Menggunakan connection pool untuk efisiensi dan connection reuse.
 *
 * @module config/database
 */

const knex = require('knex');
const env = require('./env');
const { logger } = require('./logger');

/** @type {import('knex').Knex} */
let db;

/**
 * Membuat dan mengembalikan instance database Knex.
 * Instance di-singleton — hanya satu koneksi pool per proses.
 *
 * @returns {import('knex').Knex} Knex instance yang telah dikonfigurasi
 */
function getDatabase() {
  if (db) {
    return db;
  }

  db = knex({
    client: 'pg',
    connection: {
      connectionString: env.DATABASE_URL,
      ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    },
    pool: {
      min: env.DATABASE_POOL_MIN,
      max: env.DATABASE_POOL_MAX,
      acquireTimeoutMillis: 30000,
      createTimeoutMillis: 30000,
      destroyTimeoutMillis: 5000,
      idleTimeoutMillis: 600000,
      reapIntervalMillis: 1000,
      createRetryIntervalMillis: 100,
    },
    // Log query slow (> 1000ms) di production
    asyncStackTraces: env.NODE_ENV === 'development',
  });

  // Event listener untuk monitoring koneksi
  db.client.pool.on('createSuccess', () => {
    logger.debug('Database: Koneksi baru berhasil dibuat');
  });

  db.client.pool.on('destroySuccess', () => {
    logger.debug('Database: Koneksi dihancurkan');
  });

  return db;
}

/**
 * Menguji koneksi database.
 * Dipanggil saat startup untuk memastikan DB dapat dijangkau.
 *
 * @returns {Promise<void>}
 * @throws {Error} Jika koneksi gagal
 */
async function testConnection() {
  const database = getDatabase();
  await database.raw('SELECT 1 AS health_check');
  logger.info('Database: Koneksi berhasil', {
    pool: {
      min: env.DATABASE_POOL_MIN,
      max: env.DATABASE_POOL_MAX,
    },
  });
}

/**
 * Menutup seluruh koneksi pool dengan graceful.
 * Dipanggil saat shutdown signal diterima.
 *
 * @returns {Promise<void>}
 */
async function closeDatabase() {
  if (db) {
    await db.destroy();
    db = null;
    logger.info('Database: Semua koneksi ditutup');
  }
}

module.exports = { getDatabase, testConnection, closeDatabase };

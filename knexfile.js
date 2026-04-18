'use strict';

/**
 * Knex configuration file for DropID database migrations & seeding.
 * Supports multiple environments via NODE_ENV.
 *
 * @module knexfile
 * @see https://knexjs.org/guide/#configuration-options
 */

require('dotenv').config({
  path: `.env.${process.env.NODE_ENV || 'development'}`,
});

/** @type {import('knex').Knex.Config} */
const baseConfig = {
  client: 'pg',
  migrations: {
    directory: './database/migrations',
    tableName: 'knex_migrations',
    extension: 'js',
  },
  seeds: {
    directory: './database/seeds',
  },
};

/** @type {Object.<string, import('knex').Knex.Config>} */
module.exports = {
  development: {
    ...baseConfig,
    connection: process.env.DATABASE_URL,
    pool: {
      min: parseInt(process.env.DATABASE_POOL_MIN || '2', 10),
      max: parseInt(process.env.DATABASE_POOL_MAX || '10', 10),
    },
    debug: true,
  },

  staging: {
    ...baseConfig,
    connection: {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    },
    pool: {
      min: parseInt(process.env.DATABASE_POOL_MIN || '2', 10),
      max: parseInt(process.env.DATABASE_POOL_MAX || '15', 10),
    },
  },

  production: {
    ...baseConfig,
    connection: {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: true },
    },
    pool: {
      min: parseInt(process.env.DATABASE_POOL_MIN || '5', 10),
      max: parseInt(process.env.DATABASE_POOL_MAX || '20', 10),
      acquireTimeoutMillis: 30000,
      createTimeoutMillis: 30000,
      idleTimeoutMillis: 600000,
    },
    debug: false,
  },

  // Environment untuk CI testing (menggunakan Testcontainers)
  test: {
    ...baseConfig,
    connection: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5433/dropid_test',
    pool: { min: 1, max: 5 },
  },
};

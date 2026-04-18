'use strict';

/**
 * HTTP Server dengan Graceful Shutdown untuk DropID.
 * Entry point aplikasi — dipanggil dengan `node src/server.js`.
 *
 * Graceful shutdown memastikan:
 * - Request yang sedang berjalan selesai dulu
 * - Koneksi database ditutup dengan benar
 * - Tidak ada data yang terpotong
 *
 * @module server
 */

const http = require('http');
const app = require('./app');
const env = require('./config/env');
const { logger } = require('./config/logger');
const { testConnection, closeDatabase } = require('./config/database');

/** Timeout untuk graceful shutdown dalam milliseconds */
const SHUTDOWN_TIMEOUT_MS = 30000;

/** HTTP server instance */
const server = http.createServer(app);

/**
 * Menginisialisasi server:
 * 1. Test koneksi database
 * 2. Start HTTP server
 * 3. Log informasi startup
 *
 * @returns {Promise<void>}
 */
async function startServer() {
  try {
    logger.info('Memulai DropID API Server...', {
      nodeVersion: process.version,
      environment: env.NODE_ENV,
      port: env.PORT,
    });

    // Verifikasi koneksi database sebelum menerima request
    await testConnection();

    server.listen(env.PORT, () => {
      logger.info('DropID API Server berjalan', {
        port: env.PORT,
        pid: process.pid,
        url: `http://localhost:${env.PORT}`,
        healthCheck: `http://localhost:${env.PORT}/health`,
        apiBase: `http://localhost:${env.PORT}/api/${env.API_VERSION}`,
      });
    });
  } catch (err) {
    logger.error('Gagal memulai server', {
      errorMessage: err.message,
      stack: err.stack,
    });
    process.exit(1);
  }
}

/**
 * Graceful shutdown handler.
 * Dipanggil saat menerima SIGTERM atau SIGINT.
 *
 * @param {string} signal - Signal yang diterima (SIGTERM/SIGINT)
 * @returns {Promise<void>}
 */
async function gracefulShutdown(signal) {
  logger.info(`Signal ${signal} diterima — memulai graceful shutdown...`);

  // Set timeout untuk force-kill jika shutdown terlalu lama
  const forceKillTimer = setTimeout(() => {
    logger.error('Graceful shutdown timeout — force exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  forceKillTimer.unref(); // Jangan tahan event loop karena timer ini

  try {
    // Stop menerima request baru
    await new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) return reject(err);
        resolve();
      });
    });

    logger.info('HTTP server ditutup');

    // Tutup koneksi database
    await closeDatabase();

    logger.info('Graceful shutdown selesai');
    clearTimeout(forceKillTimer);
    process.exit(0);
  } catch (err) {
    logger.error('Error saat graceful shutdown', { errorMessage: err.message });
    process.exit(1);
  }
}

// ── Signal Handlers ──
process.on('SIGTERM', () => gracefulShutdown('SIGTERM')); // Container/PM2 stop
process.on('SIGINT', () => gracefulShutdown('SIGINT'));   // Ctrl+C di development

// ── Unhandled Error Handlers ──
process.on('uncaughtException', (err) => {
  logger.error('FATAL: Uncaught Exception', {
    errorName: err.name,
    errorMessage: err.message,
    stack: err.stack,
  });
  // Berikan waktu untuk flush log sebelum exit
  setTimeout(() => process.exit(1), 1000);
});

process.on('unhandledRejection', (reason) => {
  logger.error('FATAL: Unhandled Promise Rejection', {
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
});

// ── Start ──
startServer();

module.exports = server;

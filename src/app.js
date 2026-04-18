'use strict';

/**
 * Express Application Setup untuk DropID.
 * Mengkonfigurasi middleware, security headers, routes, dan health check.
 *
 * @module app
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { v4: uuidv4 } = require('uuid');
const env = require('./config/env');
const { logger, logHttpRequest } = require('./config/logger');
const { testConnection } = require('./config/database');
const apiRoutes = require('./routes/index');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler.middleware');
const { globalRateLimiter } = require('./middleware/rateLimiter.middleware');

const app = express();

// ── Security Headers (OWASP A05 — Security Misconfiguration) ──
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"], // Bisa diperketat setelah CSP report diterapkan
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }),
);

// ── CORS ──
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true, // Diperlukan untuk cookie
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// ── Body Parser ──
app.use(express.json({ limit: '1mb' })); // Limit untuk mencegah large payload DoS
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// ── Cookie Parser ──
app.use(cookieParser());

// ── Request ID Middleware ──
// Setiap request mendapat ID unik untuk tracing & logging
app.use((req, _res, next) => {
  req.id = req.headers['x-request-id'] || uuidv4();
  next();
});

// ── HTTP Request Logger ──
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logHttpRequest(req, res, Date.now() - start);
  });
  next();
});

// ── Global Rate Limiter ──
app.use(globalRateLimiter);

// ── Trust Proxy (jika di belakang NGINX/load balancer) ──
if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// ────────────────────────────────────────────────────────────
// HEALTH CHECK ENDPOINT
// Digunakan oleh monitoring, load balancer, dan Docker health check.
// Memeriksa: aplikasi running + koneksi database OK.
// ────────────────────────────────────────────────────────────
app.get('/health', async (req, res) => {
  try {
    await testConnection();

    return res.status(200).json({
      status: 'healthy',
      service: 'dropid-api',
      version: '1.0.0',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      checks: {
        database: 'ok',
        memory: {
          used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
          total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB',
        },
      },
    });
  } catch (err) {
    logger.error('Health check gagal', { errorMessage: err.message });
    return res.status(503).json({
      status: 'unhealthy',
      service: 'dropid-api',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'error',
      },
    });
  }
});

// ── API Routes ──
app.use(`/api/${env.API_VERSION}`, apiRoutes);

// ── 404 Handler ─ dipasang setelah semua routes ──
app.use(notFoundHandler);

// ── Global Error Handler ── harus TERAKHIR ──
app.use(errorHandler);

module.exports = app;

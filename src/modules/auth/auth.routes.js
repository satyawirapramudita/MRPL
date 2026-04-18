'use strict';

/**
 * Auth Routes untuk DropID.
 *
 * Routes:
 * POST /api/v1/auth/login    — Login admin (public, rate limited)
 * POST /api/v1/auth/refresh  — Refresh access token (public, rate limited)
 * POST /api/v1/auth/logout   — Logout admin (authenticated)
 *
 * @module modules/auth/auth.routes
 */

const { Router } = require('express');
const controller = require('./auth.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { loginRateLimiter } = require('../../middleware/rateLimiter.middleware');

const router = Router();

/**
 * POST /login
 * Rate limiter ketat: 5 request per 15 menit per IP
 */
router.post('/login', loginRateLimiter, controller.login);

/**
 * POST /refresh
 * Lebih longgar dari login tapi tetap butuh proteksi
 */
router.post('/refresh', controller.refresh);

/**
 * POST /logout
 * Memerlukan JWT yang valid
 */
router.post('/logout', authenticate, controller.logout);

module.exports = router;

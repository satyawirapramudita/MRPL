'use strict';

/**
 * Main API Router untuk DropID.
 * Mendaftarkan semua module routes dengan prefix /api/v1.
 *
 * @module routes/index
 */

const { Router } = require('express');
const authRoutes = require('../modules/auth/auth.routes');

const router = Router();

// ── Auth Module ──
router.use('/auth', authRoutes);

// ── Placeholder untuk module berikutnya (akan diisi di Fase 5D+) ──
// router.use('/catalog', catalogRoutes);
// router.use('/product-pages', productPageRoutes);
// router.use('/orders', orderRoutes);
// router.use('/payment', paymentRoutes);
// router.use('/analytics', analyticsRoutes);
// router.use('/sync', syncRoutes);

module.exports = router;

'use strict';

/**
 * RBAC (Role-Based Access Control) Middleware untuk DropID.
 * Digunakan setelah authenticate() middleware.
 *
 * @module middleware/rbac
 */

const { ForbiddenError } = require('../utils/errors');
const { auditLogger } = require('../config/logger');

/**
 * Membuat middleware RBAC yang memvalidasi role pengguna.
 * Harus dipasang setelah authenticate() — memerlukan req.user.
 *
 * @param {...string} allowedRoles - Role yang diizinkan (variadic)
 * @returns {import('express').RequestHandler} Middleware RBAC
 *
 * @example
 * // Izinkan hanya admin
 * router.get('/catalog', authenticate, authorize('admin'), catalogController.list);
 *
 * @example
 * // Izinkan admin dan manager (jika ada di masa depan)
 * router.get('/reports', authenticate, authorize('admin', 'manager'), reportsController.get);
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    // Pastikan authenticate() sudah dipanggil sebelum ini
    if (!req.user) {
      return next(new ForbiddenError('Autentikasi diperlukan sebelum otorisasi'));
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      // Audit log — akses ditolak karena role tidak sesuai
      auditLogger.warn('RBAC: Akses ditolak', {
        event: 'ACCESS_DENIED',
        requestId: req.id,
        userId: req.user.id,
        userRole,
        requiredRoles: allowedRoles,
        method: req.method,
        path: req.path,
        ip: req.ip,
      });

      return next(
        new ForbiddenError(
          `Akses ditolak. Role '${userRole}' tidak memiliki izin untuk endpoint ini.`,
        ),
      );
    }

    return next();
  };
}

module.exports = { authorize };

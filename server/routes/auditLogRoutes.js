const express = require('express');
const router = express.Router();
const auditLogController = require('../controllers/auditLogController');
const { checkPermission } = require('../middlewares/auth');

/**
 * @swagger
 * /audit-logs:
 *   get:
 *     summary: Get all audit logs
 *     tags: [AuditLogs]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: entity
 *         schema:
 *           type: string
 *         description: Filter by entity
 *     responses:
 *       200:
 *         description: The list of audit logs
 */
router.get('/', checkPermission('view_audit_logs'), auditLogController.getAllLogs);

module.exports = router;

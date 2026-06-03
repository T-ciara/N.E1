const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reportController');
const { authenticate, requireRole } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Real-time reporting endpoints
 */

/**
 * @swagger
 * /api/reports/inventory:
 *   get:
 *     summary: Full inventory report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Inventory summary
 */
router.get('/inventory', authenticate, ctrl.getInventoryReport);
router.get('/inventory/daily', authenticate, ctrl.getDailyInventory);
router.get('/inventory/monthly', authenticate, ctrl.getMonthlyInventory);
router.get('/inventory/yearly', authenticate, ctrl.getYearlyInventory);

/**
 * @swagger
 * /api/reports/inspections/pending:
 *   get:
 *     summary: Pending inspections report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pending inspections
 */
router.get('/inspections/pending', authenticate, ctrl.getPendingInspections);
router.get('/inspections/completed', authenticate, ctrl.getCompletedInspections);
router.get('/inspections/overdue', authenticate, ctrl.getOverdueInspections);

/**
 * @swagger
 * /api/reports/compliance/expired:
 *   get:
 *     summary: Expired extinguishers
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Expired extinguishers list
 */
router.get('/compliance/expired', authenticate, ctrl.getExpiredExtinguishers);
router.get('/compliance/upcoming', authenticate, ctrl.getUpcomingExpirations);
router.get('/compliance/status', authenticate, ctrl.getComplianceStatus);

/**
 * @swagger
 * /api/reports/maintenance/history:
 *   get:
 *     summary: Maintenance history report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Maintenance history
 */
router.get('/maintenance/history', authenticate, ctrl.getMaintenanceHistory);
router.get('/maintenance/frequency', authenticate, ctrl.getMaintenanceFrequency);
router.get('/maintenance/recent', authenticate, ctrl.getRecentMaintenance);

/**
 * @swagger
 * /api/reports/export/pdf:
 *   get:
 *     summary: Export report as PDF
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [inventory, inspections, maintenance]
 *     responses:
 *       200:
 *         description: PDF file
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get('/export/pdf', authenticate, ctrl.exportPDF);

/**
 * @swagger
 * /api/reports/export/csv:
 *   get:
 *     summary: Export report as CSV
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [inventory, inspections, maintenance]
 *     responses:
 *       200:
 *         description: CSV file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 */
router.get('/export/csv', authenticate, ctrl.exportCSV);

module.exports = router;

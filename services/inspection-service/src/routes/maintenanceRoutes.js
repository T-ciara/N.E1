const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/maintenanceController');
const { authenticate, requireRole } = require('../middleware/auth');

const requireInternalKey = (req, res, next) => {
  if (req.headers['x-internal-key'] !== process.env.INTERNAL_API_KEY) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
};

/**
 * @swagger
 * tags:
 *   name: Maintenance
 *   description: Maintenance logging endpoints
 */

/**
 * @swagger
 * /api/maintenance:
 *   post:
 *     summary: Log a maintenance activity
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [extinguisherId, actionTaken, maintenanceDate]
 *             properties:
 *               extinguisherId:
 *                 type: string
 *               actionTaken:
 *                 type: string
 *               maintenanceDate:
 *                 type: string
 *                 format: date
 *               issuesIdentified:
 *                 type: string
 *               notes:
 *                 type: string
 *               recommendations:
 *                 type: string
 *     responses:
 *       201:
 *         description: Maintenance logged
 */
router.post(
  '/',
  authenticate,
  requireRole('admin', 'inspector'),
  [
    body('extinguisherId').isUUID().withMessage('Valid extinguisher ID required'),
    body('actionTaken').notEmpty().withMessage('Action taken is required'),
    body('maintenanceDate').isDate().withMessage('Valid date required'),
  ],
  ctrl.create
);

/**
 * @swagger
 * /api/maintenance:
 *   get:
 *     summary: List all maintenance logs
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of maintenance logs
 */
router.get('/', authenticate, ctrl.getAll);

/**
 * @swagger
 * /api/maintenance/{id}:
 *   get:
 *     summary: Get maintenance log by ID
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Maintenance log details
 */
router.get('/:id', authenticate, ctrl.getById);

/**
 * @swagger
 * /api/maintenance/{id}:
 *   put:
 *     summary: Update a maintenance log
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated
 */
router.put('/:id', authenticate, requireRole('admin', 'inspector'), ctrl.update);

/**
 * @swagger
 * /api/maintenance/{id}:
 *   delete:
 *     summary: Delete a maintenance log
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Deleted
 */
router.delete('/:id', authenticate, requireRole('admin'), ctrl.remove);

router.get('/internal/all', requireInternalKey, ctrl.internalGetAll);

module.exports = router;

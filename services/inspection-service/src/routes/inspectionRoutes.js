const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/inspectionController');
const { authenticate, requireRole } = require('../middleware/auth');
const jwt = require('jsonwebtoken');

const requireInternalKey = (req, res, next) => {
  if (req.headers['x-internal-key'] !== process.env.INTERNAL_API_KEY) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
};

/**
 * @swagger
 * tags:
 *   name: Inspections
 *   description: Inspection scheduling endpoints
 */

/**
 * @swagger
 * /api/inspections:
 *   post:
 *     summary: Schedule a new inspection
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [extinguisherId, inspectorId, scheduledDate, scheduledTime]
 *             properties:
 *               extinguisherId:
 *                 type: string
 *               inspectorId:
 *                 type: string
 *               scheduledDate:
 *                 type: string
 *                 format: date
 *               scheduledTime:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Inspection scheduled
 */
router.post(
  '/',
  authenticate,
  requireRole('admin', 'inspector', 'user'),
  [
    body('extinguisherId').isUUID().withMessage('Valid extinguisher ID required'),
    body('inspectorId').isUUID().withMessage('Valid inspector ID required'),
    body('scheduledDate').isDate().withMessage('Valid date required'),
    body('scheduledTime').notEmpty().withMessage('Scheduled time required'),
  ],
  ctrl.schedule
);

/**
 * @swagger
 * /api/inspections:
 *   get:
 *     summary: List all inspections
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of inspections
 */
router.get('/', authenticate, ctrl.getAll);

/**
 * @swagger
 * /api/inspections/{id}:
 *   get:
 *     summary: Get inspection by ID
 *     tags: [Inspections]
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
 *         description: Inspection details
 */
router.get('/:id', authenticate, ctrl.getById);

/**
 * @swagger
 * /api/inspections/{id}:
 *   put:
 *     summary: Update inspection status or details
 *     tags: [Inspections]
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
 *         description: Updated successfully
 */
router.put(
  '/:id',
  authenticate,
  requireRole('admin', 'inspector'),
  [
    body('status').optional().isIn(['pending', 'in_progress', 'completed', 'overdue', 'cancelled']),
    body('result').optional().isIn(['pass', 'fail', 'needs_attention']),
  ],
  ctrl.update
);

/**
 * @swagger
 * /api/inspections/{id}:
 *   delete:
 *     summary: Delete an inspection
 *     tags: [Inspections]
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

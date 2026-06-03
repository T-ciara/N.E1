const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/extinguisherController');
const { authenticate, requireRole, requireInternalKey } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Extinguishers
 *   description: Fire extinguisher management endpoints
 */

/**
 * @swagger
 * /api/extinguishers:
 *   post:
 *     summary: Register a new fire extinguisher
 *     tags: [Extinguishers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [serialNumber, location, type, size, installationDate, expiryDate]
 *             properties:
 *               serialNumber:
 *                 type: string
 *               location:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [water, co2, foam, dry_chemical]
 *               size:
 *                 type: string
 *                 enum: ["2.5lb", "5lb", "9lb", "12lb"]
 *               installationDate:
 *                 type: string
 *                 format: date
 *               expiryDate:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [active, inactive, expired, under_maintenance]
 *     responses:
 *       201:
 *         description: Extinguisher registered
 *       409:
 *         description: Serial number already exists
 */
router.post(
  '/',
  authenticate,
  requireRole('admin', 'inspector'),
  [
    body('serialNumber').notEmpty().withMessage('Serial number required'),
    body('location').notEmpty().withMessage('Location required'),
    body('type').isIn(['water', 'co2', 'foam', 'dry_chemical']).withMessage('Invalid type'),
    body('size').isIn(['2.5lb', '5lb', '9lb', '12lb']).withMessage('Invalid size'),
    body('installationDate').isDate().withMessage('Valid installation date required'),
    body('expiryDate').isDate().withMessage('Valid expiry date required'),
  ],
  ctrl.create
);

/**
 * @swagger
 * /api/extinguishers:
 *   get:
 *     summary: List all fire extinguishers
 *     tags: [Extinguishers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of extinguishers
 */
router.get('/', authenticate, ctrl.getAll);

/**
 * @swagger
 * /api/extinguishers/{id}:
 *   get:
 *     summary: Get extinguisher by ID
 *     tags: [Extinguishers]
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
 *         description: Extinguisher details
 *       404:
 *         description: Not found
 */
router.get('/:id', authenticate, ctrl.getById);

/**
 * @swagger
 * /api/extinguishers/{id}:
 *   put:
 *     summary: Update extinguisher information
 *     tags: [Extinguishers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               location:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [water, co2, foam, dry_chemical]
 *               size:
 *                 type: string
 *                 enum: ["2.5lb", "5lb", "9lb", "12lb"]
 *               installationDate:
 *                 type: string
 *                 format: date
 *               expiryDate:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [active, inactive, expired, under_maintenance]
 *     responses:
 *       200:
 *         description: Updated successfully
 *       404:
 *         description: Extinguisher not found
 */
router.put('/:id', authenticate, requireRole('admin', 'inspector'), ctrl.update);

/**
 * @swagger
 * /api/extinguishers/{id}:
 *   delete:
 *     summary: Delete an extinguisher record
 *     tags: [Extinguishers]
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
 *         description: Deleted successfully
 */
router.delete('/:id', authenticate, requireRole('admin'), ctrl.remove);

router.get('/internal/all', requireInternalKey, ctrl.internalGetAll);

module.exports = router;

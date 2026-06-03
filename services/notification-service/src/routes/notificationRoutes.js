const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const ctrl = require('../controllers/notificationController');
const { authenticate, requireRole, requireInternalKey } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Notification management endpoints
 */

/**
 * @swagger
 * /api/notifications/send:
 *   post:
 *     summary: Send a notification (internal use)
 *     tags: [Notifications]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, type, title, message]
 *             properties:
 *               userId:
 *                 type: string
 *               type:
 *                 type: string
 *               title:
 *                 type: string
 *               message:
 *                 type: string
 *               recipientEmail:
 *                 type: string
 *     responses:
 *       201:
 *         description: Notification sent
 */
router.post(
  '/send',
  requireInternalKey,
  [
    body('userId').isUUID().withMessage('Valid user ID required'),
    body('type').isIn(['inspection_scheduled', 'inspection_reminder', 'maintenance_due', 'password_reset', 'general']),
    body('title').notEmpty(),
    body('message').notEmpty(),
  ],
  ctrl.send
);

/**
 * @swagger
 * /api/notifications/user/{userId}:
 *   get:
 *     summary: Get notifications for a user
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User notifications
 */
router.get('/user/:userId', authenticate, ctrl.getUserNotifications);

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   put:
 *     summary: Mark notification as read
 *     tags: [Notifications]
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
 *         description: Marked as read
 */
router.put('/:id/read', authenticate, ctrl.markAsRead);

/**
 * @swagger
 * /api/notifications/{id}:
 *   delete:
 *     summary: Delete a notification
 *     tags: [Notifications]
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
router.delete('/:id', authenticate, ctrl.deleteNotification);

module.exports = router;

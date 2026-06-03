const { validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');

const getTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

const send = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { userId, type, title, message, recipientEmail } = req.body;

  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      recipientEmail,
    });

    if (recipientEmail && process.env.SMTP_USER) {
      try {
        const transporter = getTransporter();
        await transporter.sendMail({
          from: process.env.FROM_EMAIL,
          to: recipientEmail,
          subject: title,
          text: message,
          html: `<p>${message}</p>`,
        });
        await notification.update({ emailSent: true });
      } catch (emailErr) {
        console.error('Email send failed:', emailErr.message);
      }
    }

    res.status(201).json({ message: 'Notification sent', notification });
  } catch (err) {
    console.error('Notification error:', err.message);
    res.status(500).json({ message: 'Failed to send notification' });
  }
};

const getUserNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, isRead } = req.query;
    const where = { userId: req.params.userId };
    if (isRead !== undefined) where.isRead = isRead === 'true';

    if (req.user.role !== 'admin' && req.user.userId !== req.params.userId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Notification.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
      notifications: rows,
    });
  } catch {
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
};

const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Notification not found' });

    if (req.user.role !== 'admin' && req.user.userId !== notification.userId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await notification.update({ isRead: true });
    res.json({ message: 'Notification marked as read' });
  } catch {
    res.status(500).json({ message: 'Failed to update notification' });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Notification not found' });

    if (req.user.role !== 'admin' && req.user.userId !== notification.userId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await notification.destroy();
    res.json({ message: 'Notification deleted' });
  } catch {
    res.status(500).json({ message: 'Delete failed' });
  }
};

module.exports = { send, getUserNotifications, markAsRead, deleteNotification };

const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const axios = require('axios');
const Inspection = require('../models/Inspection');

const schedule = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { extinguisherId, inspectorId, scheduledDate, scheduledTime, notes } = req.body;

  try {
    const inspection = await Inspection.create({
      extinguisherId,
      inspectorId,
      scheduledDate,
      scheduledTime,
      notes,
      scheduledBy: req.user.userId,
      status: 'pending',
    });

    try {
      await axios.post(
        `${process.env.NOTIFICATION_SERVICE_URL}/api/notifications/send`,
        {
          userId: inspectorId,
          type: 'inspection_scheduled',
          title: 'Inspection Scheduled',
          message: `You have a new inspection scheduled for ${scheduledDate} at ${scheduledTime} for extinguisher ${extinguisherId}.`,
        },
        { headers: { 'x-internal-key': process.env.INTERNAL_API_KEY } }
      );
    } catch (notifErr) {
      console.error('Notification failed:', notifErr.message);
    }

    res.status(201).json({ message: 'Inspection scheduled successfully', inspection });
  } catch (err) {
    console.error('Schedule inspection error:', err.message);
    res.status(500).json({ message: 'Failed to schedule inspection' });
  }
};

const getAll = async (req, res) => {
  try {
    const { status, inspectorId, extinguisherId, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (inspectorId) where.inspectorId = inspectorId;
    if (extinguisherId) where.extinguisherId = extinguisherId;

    if (req.user.role === 'inspector') {
      where.inspectorId = req.user.userId;
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Inspection.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['scheduledDate', 'ASC']],
    });

    res.json({
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
      inspections: rows,
    });
  } catch {
    res.status(500).json({ message: 'Failed to fetch inspections' });
  }
};

const getById = async (req, res) => {
  try {
    const inspection = await Inspection.findByPk(req.params.id);
    if (!inspection) return res.status(404).json({ message: 'Inspection not found' });
    res.json({ inspection });
  } catch {
    res.status(500).json({ message: 'Failed to fetch inspection' });
  }
};

const update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const inspection = await Inspection.findByPk(req.params.id);
    if (!inspection) return res.status(404).json({ message: 'Inspection not found' });

    const { status, result, notes, scheduledDate, scheduledTime } = req.body;
    const updates = {};
    if (status !== undefined) updates.status = status;
    if (result !== undefined) updates.result = result;
    if (notes !== undefined) updates.notes = notes;
    if (scheduledDate !== undefined) updates.scheduledDate = scheduledDate;
    if (scheduledTime !== undefined) updates.scheduledTime = scheduledTime;

    await inspection.update(updates);
    res.json({ message: 'Inspection updated successfully', inspection });
  } catch {
    res.status(500).json({ message: 'Update failed' });
  }
};

const remove = async (req, res) => {
  try {
    const inspection = await Inspection.findByPk(req.params.id);
    if (!inspection) return res.status(404).json({ message: 'Inspection not found' });
    await inspection.destroy();
    res.json({ message: 'Inspection deleted successfully' });
  } catch {
    res.status(500).json({ message: 'Delete failed' });
  }
};

const internalGetAll = async (req, res) => {
  try {
    const inspections = await Inspection.findAll({ order: [['scheduledDate', 'ASC']] });
    res.json({ inspections });
  } catch {
    res.status(500).json({ message: 'Failed to fetch inspections' });
  }
};

module.exports = { schedule, getAll, getById, update, remove, internalGetAll };

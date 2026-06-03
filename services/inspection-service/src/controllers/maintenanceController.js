const { validationResult } = require('express-validator');
const MaintenanceLog = require('../models/MaintenanceLog');

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { extinguisherId, actionTaken, maintenanceDate, issuesIdentified, notes, recommendations } = req.body;

  try {
    const log = await MaintenanceLog.create({
      extinguisherId,
      inspectorId: req.user.userId,
      actionTaken,
      maintenanceDate,
      issuesIdentified,
      notes,
      recommendations,
    });

    res.status(201).json({ message: 'Maintenance logged successfully', maintenanceLog: log });
  } catch (err) {
    console.error('Maintenance log error:', err.message);
    res.status(500).json({ message: 'Failed to log maintenance' });
  }
};

const getAll = async (req, res) => {
  try {
    const { extinguisherId, inspectorId, page = 1, limit = 20 } = req.query;
    const where = {};
    if (extinguisherId) where.extinguisherId = extinguisherId;
    if (inspectorId) where.inspectorId = inspectorId;
    if (req.user.role === 'inspector') where.inspectorId = req.user.userId;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await MaintenanceLog.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['maintenanceDate', 'DESC']],
    });

    res.json({
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
      maintenanceLogs: rows,
    });
  } catch {
    res.status(500).json({ message: 'Failed to fetch maintenance logs' });
  }
};

const getById = async (req, res) => {
  try {
    const log = await MaintenanceLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ message: 'Maintenance log not found' });
    res.json({ maintenanceLog: log });
  } catch {
    res.status(500).json({ message: 'Failed to fetch maintenance log' });
  }
};

const update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const log = await MaintenanceLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ message: 'Maintenance log not found' });

    if (req.user.role === 'inspector' && log.inspectorId !== req.user.userId) {
      return res.status(403).json({ message: 'Cannot update another inspector\'s log' });
    }

    const { actionTaken, maintenanceDate, issuesIdentified, notes, recommendations } = req.body;
    const updates = {};
    if (actionTaken !== undefined) updates.actionTaken = actionTaken;
    if (maintenanceDate !== undefined) updates.maintenanceDate = maintenanceDate;
    if (issuesIdentified !== undefined) updates.issuesIdentified = issuesIdentified;
    if (notes !== undefined) updates.notes = notes;
    if (recommendations !== undefined) updates.recommendations = recommendations;

    await log.update(updates);
    res.json({ message: 'Maintenance log updated', maintenanceLog: log });
  } catch {
    res.status(500).json({ message: 'Update failed' });
  }
};

const remove = async (req, res) => {
  try {
    const log = await MaintenanceLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ message: 'Maintenance log not found' });
    await log.destroy();
    res.json({ message: 'Maintenance log deleted' });
  } catch {
    res.status(500).json({ message: 'Delete failed' });
  }
};

const internalGetAll = async (req, res) => {
  try {
    const logs = await MaintenanceLog.findAll({ order: [['maintenanceDate', 'DESC']] });
    res.json({ maintenanceLogs: logs });
  } catch {
    res.status(500).json({ message: 'Failed to fetch maintenance logs' });
  }
};

module.exports = { create, getAll, getById, update, remove, internalGetAll };

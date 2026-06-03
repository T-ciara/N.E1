const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const Extinguisher = require('../models/Extinguisher');

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { serialNumber, location, type, size, installationDate, expiryDate, status } = req.body;

  try {
    const existing = await Extinguisher.findOne({ where: { serialNumber } });
    if (existing) {
      return res.status(409).json({ message: 'Serial number already registered' });
    }

    const extinguisher = await Extinguisher.create({
      serialNumber,
      location,
      type,
      size,
      installationDate,
      expiryDate,
      status: status || 'active',
      createdBy: req.user.userId,
    });

    res.status(201).json({ message: 'Extinguisher registered successfully', extinguisher });
  } catch (err) {
    console.error('Create extinguisher error:', err.message);
    res.status(500).json({ message: 'Failed to register extinguisher' });
  }
};

const getAll = async (req, res) => {
  try {
    const { status, type, location, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (location) where.location = { [Op.iLike]: `%${location}%` };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Extinguisher.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
      extinguishers: rows,
    });
  } catch {
    res.status(500).json({ message: 'Failed to fetch extinguishers' });
  }
};

const getById = async (req, res) => {
  try {
    const extinguisher = await Extinguisher.findByPk(req.params.id);
    if (!extinguisher) return res.status(404).json({ message: 'Extinguisher not found' });
    res.json({ extinguisher });
  } catch {
    res.status(500).json({ message: 'Failed to fetch extinguisher' });
  }
};

const update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const extinguisher = await Extinguisher.findByPk(req.params.id);
    if (!extinguisher) return res.status(404).json({ message: 'Extinguisher not found' });

    const { location, type, size, installationDate, expiryDate, status } = req.body;
    const updates = {};
    if (location !== undefined) updates.location = location;
    if (type !== undefined) updates.type = type;
    if (size !== undefined) updates.size = size;
    if (installationDate !== undefined) updates.installationDate = installationDate;
    if (expiryDate !== undefined) updates.expiryDate = expiryDate;
    if (status !== undefined) updates.status = status;

    await extinguisher.update(updates);
    res.json({ message: 'Extinguisher updated successfully', extinguisher });
  } catch {
    res.status(500).json({ message: 'Update failed' });
  }
};

const remove = async (req, res) => {
  try {
    const extinguisher = await Extinguisher.findByPk(req.params.id);
    if (!extinguisher) return res.status(404).json({ message: 'Extinguisher not found' });
    await extinguisher.destroy();
    res.json({ message: 'Extinguisher deleted successfully' });
  } catch {
    res.status(500).json({ message: 'Delete failed' });
  }
};

const internalGetAll = async (req, res) => {
  try {
    const extinguishers = await Extinguisher.findAll();
    res.json({ extinguishers });
  } catch {
    res.status(500).json({ message: 'Failed to fetch extinguishers' });
  }
};

module.exports = { create, getAll, getById, update, remove, internalGetAll };

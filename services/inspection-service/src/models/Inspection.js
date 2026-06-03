const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Inspection = sequelize.define('Inspection', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  extinguisherId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  inspectorId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  scheduledDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  scheduledTime: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'in_progress', 'completed', 'overdue', 'cancelled'),
    defaultValue: 'pending',
  },
  result: {
    type: DataTypes.ENUM('pass', 'fail', 'needs_attention'),
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  scheduledBy: {
    type: DataTypes.UUID,
    allowNull: false,
  },
}, {
  tableName: 'inspections',
  timestamps: true,
});

module.exports = Inspection;

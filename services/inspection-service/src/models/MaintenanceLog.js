const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MaintenanceLog = sequelize.define('MaintenanceLog', {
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
  actionTaken: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  maintenanceDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  issuesIdentified: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  recommendations: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'maintenance_logs',
  timestamps: true,
});

module.exports = MaintenanceLog;

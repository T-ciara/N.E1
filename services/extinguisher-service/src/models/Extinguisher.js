const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Extinguisher = sequelize.define('Extinguisher', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  serialNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('water', 'co2', 'foam', 'dry_chemical'),
    allowNull: false,
  },
  size: {
    type: DataTypes.ENUM('2.5lb', '5lb', '9lb', '12lb'),
    allowNull: false,
  },
  installationDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  expiryDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'expired', 'under_maintenance'),
    defaultValue: 'active',
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: true,
  },
}, {
  tableName: 'extinguishers',
  timestamps: true,
});

module.exports = Extinguisher;

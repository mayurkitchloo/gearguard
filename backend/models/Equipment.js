const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Equipment = sequelize.define('Equipment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  serialNumber: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    field: 'serial_number',
    validate: {
      notEmpty: true
    }
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  assignedEmployee: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'assigned_employee'
  },
  purchaseDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'purchase_date'
  },
  warrantyExpiry: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'warranty_expiry'
  },
  location: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  maintenanceTeamId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'maintenance_team_id',
    references: {
      model: 'MaintenanceTeams',
      key: 'id'
    },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  },
  defaultTechnicianId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'default_technician_id',
    references: {
      model: 'Users',
      key: 'id'
    },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  },
  isScrapped: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'is_scrapped'
  }
}, {
  tableName: 'equipment',
  timestamps: true,
  underscored: true
});

module.exports = Equipment;


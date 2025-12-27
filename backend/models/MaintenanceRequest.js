const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MaintenanceRequest = sequelize.define('MaintenanceRequest', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  subject: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  type: {
    type: DataTypes.ENUM('CORRECTIVE', 'PREVENTIVE'),
    allowNull: false,
    defaultValue: 'CORRECTIVE',
    validate: {
      isIn: [['CORRECTIVE', 'PREVENTIVE']]
    }
  },
  equipmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'equipment_id',
    references: {
      model: 'Equipment',
      key: 'id'
    },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  },
  maintenanceTeamId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'maintenance_team_id',
    references: {
      model: 'MaintenanceTeams',
      key: 'id'
    },
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
  },
  assignedTechnicianId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'assigned_technician_id',
    references: {
      model: 'Users',
      key: 'id'
    },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  },
  scheduledDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'scheduled_date'
  },
  durationHours: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'duration_hours',
    validate: {
      min: 0
    }
  },
  status: {
    type: DataTypes.ENUM('NEW', 'IN_PROGRESS', 'REPAIRED', 'SCRAP'),
    allowNull: false,
    defaultValue: 'NEW',
    validate: {
      isIn: [['NEW', 'IN_PROGRESS', 'REPAIRED', 'SCRAP']]
    }
  }
}, {
  tableName: 'maintenance_requests',
  timestamps: true,
  underscored: true
});

module.exports = MaintenanceRequest;


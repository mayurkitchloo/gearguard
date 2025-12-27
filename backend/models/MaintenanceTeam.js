const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MaintenanceTeam = sequelize.define('MaintenanceTeam', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  teamName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    field: 'team_name',
    validate: {
      notEmpty: true
    }
  }
}, {
  tableName: 'maintenance_teams',
  timestamps: true,
  underscored: true
});

module.exports = MaintenanceTeam;


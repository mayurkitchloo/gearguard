const User = require("./User");
const MaintenanceTeam = require("./MaintenanceTeam");
const Equipment = require("./Equipment");
const MaintenanceRequest = require("./MaintenanceRequest");

// Define associations

// MaintenanceTeam -> User (One-to-Many)
MaintenanceTeam.hasMany(User, {
  foreignKey: "teamId",
  as: "members",
});
User.belongsTo(MaintenanceTeam, {
  foreignKey: "teamId",
  as: "team",
});

// MaintenanceTeam -> Equipment (One-to-Many)
MaintenanceTeam.hasMany(Equipment, {
  foreignKey: "maintenanceTeamId",
  as: "equipment",
});
Equipment.belongsTo(MaintenanceTeam, {
  foreignKey: "maintenanceTeamId",
  as: "maintenanceTeam",
});

// User -> Equipment (One-to-Many for default technician)
User.hasMany(Equipment, {
  foreignKey: "defaultTechnicianId",
  as: "defaultEquipment",
});
Equipment.belongsTo(User, {
  foreignKey: "defaultTechnicianId",
  as: "defaultTechnician",
});

// Equipment -> MaintenanceRequest (One-to-Many)
Equipment.hasMany(MaintenanceRequest, {
  foreignKey: "equipmentId",
  as: "maintenanceRequests",
});
MaintenanceRequest.belongsTo(Equipment, {
  foreignKey: "equipmentId",
  as: "equipment",
});

// MaintenanceTeam -> MaintenanceRequest (One-to-Many)
MaintenanceTeam.hasMany(MaintenanceRequest, {
  foreignKey: "maintenanceTeamId",
  as: "maintenanceRequests",
});
MaintenanceRequest.belongsTo(MaintenanceTeam, {
  foreignKey: "maintenanceTeamId",
  as: "maintenanceTeam",
});

// User -> MaintenanceRequest (One-to-Many for assigned technician)
User.hasMany(MaintenanceRequest, {
  foreignKey: "assignedTechnicianId",
  as: "assignedRequests",
});
MaintenanceRequest.belongsTo(User, {
  foreignKey: "assignedTechnicianId",
  as: "assignedTechnician",
});

module.exports = {
  User,
  MaintenanceTeam,
  Equipment,
  MaintenanceRequest,
};

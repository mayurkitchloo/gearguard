const MaintenanceRequest = require('../models/MaintenanceRequest');
const Equipment = require('../models/Equipment');
const User = require('../models/User');
const MaintenanceTeam = require('../models/MaintenanceTeam');
const { Op } = require('sequelize');

/**
 * Service layer for Maintenance Request business logic
 */

/**
 * Auto-fill maintenance team and default technician when equipment is selected
 */
const autoFillFromEquipment = async (equipmentId) => {
  const equipment = await Equipment.findByPk(equipmentId, {
    include: [{
      model: MaintenanceTeam,
      as: 'maintenanceTeam'
    }, {
      model: User,
      as: 'defaultTechnician',
      attributes: ['id', 'name', 'email']
    }]
  });

  if (!equipment) {
    throw new Error('Equipment not found');
  }

  return {
    maintenanceTeamId: equipment.maintenanceTeamId,
    defaultTechnicianId: equipment.defaultTechnicianId,
    equipment
  };
};

/**
 * Create maintenance request with auto-assignment logic
 */
const createRequest = async (data, userId) => {
  const {
    subject,
    type,
    equipmentId,
    scheduledDate,
    maintenanceTeamId,
    assignedTechnicianId
  } = data;

  // Auto-fill from equipment if not provided
  let finalMaintenanceTeamId = maintenanceTeamId;
  let finalAssignedTechnicianId = assignedTechnicianId;

  if (equipmentId) {
    const equipmentData = await autoFillFromEquipment(equipmentId);
    finalMaintenanceTeamId = finalMaintenanceTeamId || equipmentData.maintenanceTeamId;
    finalAssignedTechnicianId = finalAssignedTechnicianId || equipmentData.defaultTechnicianId;
  }

  // For PREVENTIVE type, scheduled_date is mandatory
  if (type === 'PREVENTIVE' && !scheduledDate) {
    throw new Error('Scheduled date is required for preventive maintenance');
  }

  const request = await MaintenanceRequest.create({
    subject,
    type,
    equipmentId,
    maintenanceTeamId: finalMaintenanceTeamId,
    assignedTechnicianId: finalAssignedTechnicianId,
    scheduledDate,
    status: 'NEW'
  });

  return await getRequestById(request.id);
};

/**
 * Get request by ID with all associations
 */
const getRequestById = async (requestId) => {
  return await MaintenanceRequest.findByPk(requestId, {
    include: [
      {
        model: Equipment,
        as: 'equipment',
        include: [{
          model: MaintenanceTeam,
          as: 'maintenanceTeam'
        }]
      },
      {
        model: MaintenanceTeam,
        as: 'maintenanceTeam'
      },
      {
        model: User,
        as: 'assignedTechnician',
        attributes: ['id', 'name', 'email']
      }
    ]
  });
};

/**
 * Update request status with business logic
 */
const updateStatus = async (requestId, newStatus, userId, durationHours = null) => {
  const request = await getRequestById(requestId);

  if (!request) {
    throw new Error('Maintenance request not found');
  }

  // Handle status transition to SCRAP
  if (newStatus === 'SCRAP') {
    // Mark equipment as scrapped
    await Equipment.update(
      { isScrapped: true },
      { where: { id: request.equipmentId } }
    );
    
    // Log system note (in a real system, you'd have an audit log table)
    console.log(`[AUDIT] Equipment ${request.equipmentId} marked as scrapped via request ${requestId} by user ${userId}`);
  }

  // Update request
  const updateData = {
    status: newStatus
  };

  // If status is REPAIRED, allow duration to be set
  if (newStatus === 'REPAIRED' && durationHours !== null) {
    updateData.durationHours = durationHours;
  }

  await request.update(updateData);

  return await getRequestById(requestId);
};

/**
 * Assign technician to request
 */
const assignTechnician = async (requestId, technicianId, userId) => {
  const request = await getRequestById(requestId);

  if (!request) {
    throw new Error('Maintenance request not found');
  }

  // Verify technician exists and is in the same team
  const technician = await User.findByPk(technicianId);
  if (!technician) {
    throw new Error('Technician not found');
  }

  // Check if technician is in the same team (unless admin/manager)
  const currentUser = await User.findByPk(userId);
  if (currentUser.teamId && technician.teamId !== currentUser.teamId) {
    if (!['admin', 'manager'].includes(currentUser.role)) {
      throw new Error('You can only assign technicians from your team');
    }
  }

  // Update assignment and change status to IN_PROGRESS if currently NEW
  const updateData = {
    assignedTechnicianId: technicianId
  };

  if (request.status === 'NEW') {
    updateData.status = 'IN_PROGRESS';
  }

  await request.update(updateData);

  return await getRequestById(requestId);
};

/**
 * Get requests filtered by status, type, equipment, etc.
 */
const getRequests = async (filters = {}) => {
  const {
    status,
    type,
    equipmentId,
    maintenanceTeamId,
    assignedTechnicianId,
    scheduledDate
  } = filters;

  const where = {};

  if (status) {
    where.status = status;
  }

  if (type) {
    where.type = type;
  }

  if (equipmentId) {
    where.equipmentId = equipmentId;
  }

  if (maintenanceTeamId) {
    where.maintenanceTeamId = maintenanceTeamId;
  }

  if (assignedTechnicianId) {
    where.assignedTechnicianId = assignedTechnicianId;
  }

  if (scheduledDate) {
    where.scheduledDate = scheduledDate;
  }

  return await MaintenanceRequest.findAll({
    where,
    include: [
      {
        model: Equipment,
        as: 'equipment',
        include: [{
          model: MaintenanceTeam,
          as: 'maintenanceTeam'
        }]
      },
      {
        model: MaintenanceTeam,
        as: 'maintenanceTeam'
      },
      {
        model: User,
        as: 'assignedTechnician',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

/**
 * Get preventive maintenance requests for calendar view
 */
const getPreventiveRequests = async (startDate, endDate) => {
  const where = {
    type: 'PREVENTIVE',
    scheduledDate: {
      [Op.between]: [startDate, endDate]
    }
  };

  return await MaintenanceRequest.findAll({
    where,
    include: [
      {
        model: Equipment,
        as: 'equipment'
      },
      {
        model: MaintenanceTeam,
        as: 'maintenanceTeam'
      },
      {
        model: User,
        as: 'assignedTechnician',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['scheduledDate', 'ASC']]
  });
};

module.exports = {
  createRequest,
  getRequestById,
  updateStatus,
  assignTechnician,
  getRequests,
  getPreventiveRequests,
  autoFillFromEquipment
};


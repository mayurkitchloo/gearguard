const maintenanceRequestService = require('../services/maintenanceRequest.service');
const { validationResult } = require('express-validator');

// Create maintenance request
const createRequest = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Business rule: Only managers/admins can create PREVENTIVE requests
    if (req.body.type === 'PREVENTIVE' && !['admin', 'manager'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only managers and admins can create preventive maintenance requests'
      });
    }

    const request = await maintenanceRequestService.createRequest(
      req.body,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: 'Maintenance request created successfully',
      data: { request }
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating maintenance request',
      error: error.message
    });
  }
};

// Get all requests with filters
const getRequests = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      type: req.query.type,
      equipmentId: req.query.equipmentId ? parseInt(req.query.equipmentId) : undefined,
      maintenanceTeamId: req.query.maintenanceTeamId ? parseInt(req.query.maintenanceTeamId) : undefined,
      assignedTechnicianId: req.query.assignedTechnicianId ? parseInt(req.query.assignedTechnicianId) : undefined,
      scheduledDate: req.query.scheduledDate
    };

    // Filter out undefined values
    Object.keys(filters).forEach(key => filters[key] === undefined && delete filters[key]);

    // Restrict technicians to see only their team's requests (unless admin/manager)
    if (req.user.role === 'technician' && req.user.teamId) {
      filters.maintenanceTeamId = req.user.teamId;
    }

    const requests = await maintenanceRequestService.getRequests(filters);

    res.json({
      success: true,
      data: { requests },
      count: requests.length
    });
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance requests',
      error: error.message
    });
  }
};

// Get single request by ID
const getRequestById = async (req, res) => {
  try {
    const request = await maintenanceRequestService.getRequestById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance request not found'
      });
    }

    // Check team access for technicians
    if (req.user.role === 'technician' && req.user.teamId) {
      if (request.maintenanceTeamId !== req.user.teamId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. This request belongs to another team.'
        });
      }
    }

    res.json({
      success: true,
      data: { request }
    });
  } catch (error) {
    console.error('Get request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance request',
      error: error.message
    });
  }
};

// Update request status (used for drag & drop)
const updateStatus = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { status, durationHours } = req.body;

    const request = await maintenanceRequestService.updateStatus(
      req.params.id,
      status,
      req.user.id,
      durationHours
    );

    res.json({
      success: true,
      message: 'Request status updated successfully',
      data: { request }
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating request status',
      error: error.message
    });
  }
};

// Assign technician
const assignTechnician = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { technicianId } = req.body;

    // Allow self-assignment
    const finalTechnicianId = technicianId || req.user.id;

    const request = await maintenanceRequestService.assignTechnician(
      req.params.id,
      finalTechnicianId,
      req.user.id
    );

    res.json({
      success: true,
      message: 'Technician assigned successfully',
      data: { request }
    });
  } catch (error) {
    console.error('Assign technician error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error assigning technician',
      error: error.message
    });
  }
};

// Get preventive requests for calendar (date range)
const getPreventiveRequests = async (req, res) => {
  try {
    const startDate = req.query.startDate || new Date().toISOString().split('T')[0];
    const endDate = req.query.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const requests = await maintenanceRequestService.getPreventiveRequests(startDate, endDate);

    res.json({
      success: true,
      data: { requests },
      count: requests.length
    });
  } catch (error) {
    console.error('Get preventive requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching preventive requests',
      error: error.message
    });
  }
};

// Auto-fill from equipment (helper endpoint)
const autoFillFromEquipment = async (req, res) => {
  try {
    const { equipmentId } = req.params;

    const data = await maintenanceRequestService.autoFillFromEquipment(equipmentId);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Auto-fill error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error auto-filling from equipment',
      error: error.message
    });
  }
};

module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  updateStatus,
  assignTechnician,
  getPreventiveRequests,
  autoFillFromEquipment
};


const Equipment = require('../models/Equipment');
const MaintenanceTeam = require('../models/MaintenanceTeam');
const User = require('../models/User');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');

// Get all equipment
const getEquipment = async (req, res) => {
  try {
    const {
      department,
      maintenanceTeamId,
      isScrapped,
      search
    } = req.query;

    const where = {};

    if (department) {
      where.department = department;
    }

    if (maintenanceTeamId) {
      where.maintenanceTeamId = parseInt(maintenanceTeamId);
    }

    if (isScrapped !== undefined) {
      where.isScrapped = isScrapped === 'true';
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { serialNumber: { [Op.like]: `%${search}%` } },
        { location: { [Op.like]: `%${search}%` } }
      ];
    }

    const equipment = await Equipment.findAll({
      where,
      include: [
        {
          model: MaintenanceTeam,
          as: 'maintenanceTeam'
        },
        {
          model: User,
          as: 'defaultTechnician',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: { equipment },
      count: equipment.length
    });
  } catch (error) {
    console.error('Get equipment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching equipment',
      error: error.message
    });
  }
};

// Get single equipment by ID
const getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id, {
      include: [
        {
          model: MaintenanceTeam,
          as: 'maintenanceTeam'
        },
        {
          model: User,
          as: 'defaultTechnician',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    // Get related maintenance requests
    const requests = await MaintenanceRequest.findAll({
      where: { equipmentId: equipment.id },
      include: [
        {
          model: User,
          as: 'assignedTechnician',
          attributes: ['id', 'name', 'email']
        },
        {
          model: MaintenanceTeam,
          as: 'maintenanceTeam'
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Count open requests (status not REPAIRED or SCRAP)
    const openRequestsCount = requests.filter(
      req => !['REPAIRED', 'SCRAP'].includes(req.status)
    ).length;

    res.json({
      success: true,
      data: {
        equipment,
        maintenanceRequests: requests,
        openRequestsCount
      }
    });
  } catch (error) {
    console.error('Get equipment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching equipment',
      error: error.message
    });
  }
};

// Create equipment
const createEquipment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const equipment = await Equipment.create(req.body);

    const equipmentWithAssociations = await Equipment.findByPk(equipment.id, {
      include: [
        {
          model: MaintenanceTeam,
          as: 'maintenanceTeam'
        },
        {
          model: User,
          as: 'defaultTechnician',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Equipment created successfully',
      data: { equipment: equipmentWithAssociations }
    });
  } catch (error) {
    console.error('Create equipment error:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Equipment with this serial number already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating equipment',
      error: error.message
    });
  }
};

// Update equipment
const updateEquipment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const equipment = await Equipment.findByPk(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    await equipment.update(req.body);

    const equipmentWithAssociations = await Equipment.findByPk(equipment.id, {
      include: [
        {
          model: MaintenanceTeam,
          as: 'maintenanceTeam'
        },
        {
          model: User,
          as: 'defaultTechnician',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Equipment updated successfully',
      data: { equipment: equipmentWithAssociations }
    });
  } catch (error) {
    console.error('Update equipment error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Equipment with this serial number already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating equipment',
      error: error.message
    });
  }
};

// Delete equipment
const deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    // Check if equipment has open maintenance requests
    const openRequests = await MaintenanceRequest.count({
      where: {
        equipmentId: equipment.id,
        status: { [Op.notIn]: ['REPAIRED', 'SCRAP'] }
      }
    });

    if (openRequests > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete equipment with ${openRequests} open maintenance request(s). Please close all requests first.`
      });
    }

    await equipment.destroy();

    res.json({
      success: true,
      message: 'Equipment deleted successfully'
    });
  } catch (error) {
    console.error('Delete equipment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting equipment',
      error: error.message
    });
  }
};

module.exports = {
  getEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment
};


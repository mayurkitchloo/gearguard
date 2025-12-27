const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const {
  getEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment
} = require('../controllers/equipment.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Validation rules
const createEquipmentValidation = [
  body('name').trim().notEmpty().withMessage('Equipment name is required'),
  body('serialNumber').trim().notEmpty().withMessage('Serial number is required'),
  body('purchaseDate').optional().isISO8601().toDate().withMessage('Valid purchase date is required'),
  body('warrantyExpiry').optional().isISO8601().toDate().withMessage('Valid warranty expiry date is required'),
  body('maintenanceTeamId').optional().isInt().withMessage('Valid maintenance team ID is required'),
  body('defaultTechnicianId').optional().isInt().withMessage('Valid default technician ID is required')
];

const updateEquipmentValidation = [
  body('name').optional().trim().notEmpty().withMessage('Equipment name cannot be empty'),
  body('serialNumber').optional().trim().notEmpty().withMessage('Serial number cannot be empty'),
  body('purchaseDate').optional().isISO8601().toDate().withMessage('Valid purchase date is required'),
  body('warrantyExpiry').optional().isISO8601().toDate().withMessage('Valid warranty expiry date is required')
];

// Routes
router.get('/', authenticate, getEquipment);
router.get('/:id', authenticate, getEquipmentById);
router.post('/', authenticate, authorize('admin', 'manager'), createEquipmentValidation, createEquipment);
router.put('/:id', authenticate, authorize('admin', 'manager'), updateEquipmentValidation, updateEquipment);
router.delete('/:id', authenticate, authorize('admin', 'manager'), deleteEquipment);

module.exports = router;


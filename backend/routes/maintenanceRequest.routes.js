const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const {
  createRequest,
  getRequests,
  getRequestById,
  updateStatus,
  assignTechnician,
  getPreventiveRequests,
  autoFillFromEquipment
} = require('../controllers/maintenanceRequest.controller');
const { authenticate, authorize, checkTeamAccess } = require('../middleware/auth.middleware');

// Validation rules
const createRequestValidation = [
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('type').isIn(['CORRECTIVE', 'PREVENTIVE']).withMessage('Type must be CORRECTIVE or PREVENTIVE'),
  body('equipmentId').isInt().withMessage('Valid equipment ID is required'),
  body('scheduledDate').optional().isISO8601().toDate().withMessage('Valid scheduled date is required')
];

const updateStatusValidation = [
  body('status').isIn(['NEW', 'IN_PROGRESS', 'REPAIRED', 'SCRAP']).withMessage('Invalid status'),
  body('durationHours').optional().isFloat({ min: 0 }).withMessage('Duration must be a positive number')
];

const assignTechnicianValidation = [
  body('technicianId').optional().isInt().withMessage('Valid technician ID is required')
];

// Routes
router.post('/', authenticate, createRequestValidation, createRequest);
router.get('/', authenticate, getRequests);
router.get('/preventive', authenticate, getPreventiveRequests);
router.get('/auto-fill/:equipmentId', authenticate, autoFillFromEquipment);
router.get('/:id', authenticate, getRequestById);
router.patch('/:id/status', authenticate, updateStatusValidation, updateStatus);
router.patch('/:id/assign', authenticate, assignTechnicianValidation, checkTeamAccess, assignTechnician);

module.exports = router;


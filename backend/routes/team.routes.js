const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const {
  getTeams,
  getTeamById,
  createTeam,
  updateTeam,
  deleteTeam,
  assignUserToTeam,
  removeUserFromTeam
} = require('../controllers/team.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Validation rules
const createTeamValidation = [
  body('teamName').trim().notEmpty().withMessage('Team name is required')
];

const assignUserValidation = [
  body('userId').isInt().withMessage('Valid user ID is required')
];

// Routes
router.get('/', authenticate, getTeams);
router.get('/:id', authenticate, getTeamById);
router.post('/', authenticate, authorize('admin', 'manager'), createTeamValidation, createTeam);
router.put('/:id', authenticate, authorize('admin', 'manager'), createTeamValidation, updateTeam);
router.delete('/:id', authenticate, authorize('admin', 'manager'), deleteTeam);
router.post('/:id/assign-user', authenticate, authorize('admin', 'manager'), assignUserValidation, assignUserToTeam);
router.delete('/user/:userId', authenticate, authorize('admin', 'manager'), removeUserFromTeam);

module.exports = router;


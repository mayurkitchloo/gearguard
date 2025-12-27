const MaintenanceTeam = require('../models/MaintenanceTeam');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Get all teams
const getTeams = async (req, res) => {
  try {
    const teams = await MaintenanceTeam.findAll({
      include: [{
        model: User,
        as: 'members',
        attributes: ['id', 'name', 'email', 'role']
      }],
      order: [['teamName', 'ASC']]
    });

    res.json({
      success: true,
      data: { teams },
      count: teams.length
    });
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teams',
      error: error.message
    });
  }
};

// Get single team by ID
const getTeamById = async (req, res) => {
  try {
    const team = await MaintenanceTeam.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'members',
        attributes: ['id', 'name', 'email', 'role']
      }]
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance team not found'
      });
    }

    res.json({
      success: true,
      data: { team }
    });
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching team',
      error: error.message
    });
  }
};

// Create team
const createTeam = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const team = await MaintenanceTeam.create(req.body);

    const teamWithMembers = await MaintenanceTeam.findByPk(team.id, {
      include: [{
        model: User,
        as: 'members',
        attributes: ['id', 'name', 'email', 'role']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: { team: teamWithMembers }
    });
  } catch (error) {
    console.error('Create team error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Team with this name already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating team',
      error: error.message
    });
  }
};

// Update team
const updateTeam = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const team = await MaintenanceTeam.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance team not found'
      });
    }

    await team.update(req.body);

    const teamWithMembers = await MaintenanceTeam.findByPk(team.id, {
      include: [{
        model: User,
        as: 'members',
        attributes: ['id', 'name', 'email', 'role']
      }]
    });

    res.json({
      success: true,
      message: 'Team updated successfully',
      data: { team: teamWithMembers }
    });
  } catch (error) {
    console.error('Update team error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Team with this name already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating team',
      error: error.message
    });
  }
};

// Delete team
const deleteTeam = async (req, res) => {
  try {
    const team = await MaintenanceTeam.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance team not found'
      });
    }

    // Check if team has members
    const memberCount = await User.count({ where: { teamId: team.id } });
    if (memberCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete team with ${memberCount} member(s). Please reassign members first.`
      });
    }

    await team.destroy();

    res.json({
      success: true,
      message: 'Team deleted successfully'
    });
  } catch (error) {
    console.error('Delete team error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting team',
      error: error.message
    });
  }
};

// Assign user to team
const assignUserToTeam = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId } = req.body;
    const { id: teamId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const team = await MaintenanceTeam.findByPk(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    await user.update({ teamId });

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [{
        model: MaintenanceTeam,
        as: 'team'
      }]
    });

    res.json({
      success: true,
      message: 'User assigned to team successfully',
      data: { user: updatedUser }
    });
  } catch (error) {
    console.error('Assign user to team error:', error);
    res.status(500).json({
      success: false,
      message: 'Error assigning user to team',
      error: error.message
    });
  }
};

// Remove user from team
const removeUserFromTeam = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.update({ teamId: null });

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [{
        model: MaintenanceTeam,
        as: 'team'
      }]
    });

    res.json({
      success: true,
      message: 'User removed from team successfully',
      data: { user: updatedUser }
    });
  } catch (error) {
    console.error('Remove user from team error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing user from team',
      error: error.message
    });
  }
};

module.exports = {
  getTeams,
  getTeamById,
  createTeam,
  updateTeam,
  deleteTeam,
  assignUserToTeam,
  removeUserFromTeam
};


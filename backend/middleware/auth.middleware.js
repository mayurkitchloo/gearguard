const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer <token>

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch user to ensure they still exist
    const user = await User.findByPk(decoded.userId, {
      attributes: { exclude: ['password'] },
      include: [{
        model: require('../models/MaintenanceTeam'),
        as: 'team'
      }]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Token invalid.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Authentication error.'
    });
  }
};

// Middleware to check if user has required role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}.`
      });
    }

    next();
  };
};

// Middleware to check if user is in the same team (for request assignment)
const checkTeamAccess = async (req, res, next) => {
  try {
    const { maintenanceTeamId } = req.body;

    if (maintenanceTeamId && req.user.teamId) {
      if (req.user.teamId !== parseInt(maintenanceTeamId)) {
        // Allow admins and managers to access any team
        if (!['admin', 'manager'].includes(req.user.role)) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. You can only work with requests from your team.'
          });
        }
      }
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Team access check failed.'
    });
  }
};

module.exports = {
  authenticate,
  authorize,
  checkTeamAccess
};


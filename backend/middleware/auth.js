const User = require('../models/User');

// Middleware to check if user is authenticated
const requireAuth = async (req, res, next) => {
  try {
    // Check if user is logged in via session
    if (!req.session.userId) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access this resource' 
      });
    }

    // Get user from database
    const user = await User.findById(req.session.userId);
    if (!user || !user.isActive) {
      req.session.destroy();
      return res.status(401).json({ 
        error: 'User not found or inactive',
        message: 'Please log in again' 
      });
    }

    // Check if token is expired (optional additional check)
    if (user.isTokenExpired()) {
      return res.status(401).json({ 
        error: 'Token expired',
        message: 'Please log in again to refresh your session' 
      });
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      error: 'Authentication error',
      message: 'An error occurred while verifying authentication' 
    });
  }
};

// Middleware to check if user is authenticated (optional - doesn't fail if not authenticated)
const optionalAuth = async (req, res, next) => {
  try {
    if (req.session.userId) {
      const user = await User.findById(req.session.userId);
      if (user && user.isActive && !user.isTokenExpired()) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    // Continue without authentication
    next();
  }
};

module.exports = {
  requireAuth,
  optionalAuth
};

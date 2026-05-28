/**
 * Authentication Middleware
 * JWT verification and user authorization
 */

const jwt = require('jsonwebtoken');

// Verify JWT token
exports.verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'No authentication token provided'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.userId = decoded.id;
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Token has expired'
      });
    }
    return res.status(401).json({
      status: 'error',
      message: 'Invalid authentication token'
    });
  }
};

// Optional authentication - doesn't fail if no token
exports.optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      req.userId = decoded.id;
      req.user = decoded;
    } catch (error) {
      // Continue without auth if token is invalid
    }
  }
  next();
};

// Admin-only access
exports.requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      status: 'error',
      message: 'Admin access required'
    });
  }
  next();
};

// Moderator or Admin
exports.requireModerator = (req, res, next) => {
  if (!['moderator', 'admin'].includes(req.user?.role)) {
    return res.status(403).json({
      status: 'error',
      message: 'Moderator access required'
    });
  }
  next();
};

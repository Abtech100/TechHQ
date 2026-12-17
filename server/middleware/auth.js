/**
 * Authentication Middleware
 * JWT verification and user authorization
 */
const jwt = require('jsonwebtoken');
const User = require('../features/auth/auth.model');
const Admin = require('../models/admin');

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured');
  }
  return process.env.JWT_SECRET;
}

function extractBearerToken(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

// Verify JWT token
const verifyToken = async (req, res, next) => {
  const token = extractBearerToken(req);
  
  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'No authentication token provided'
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select('role status');
    const admin = user ? null : await Admin.findById(decoded.id).select('role');

    if (!user && !admin) {
      return res.status(401).json({ status: 'error', message: 'Account no longer exists' });
    }
    if (user && user.status !== 'active') {
      return res.status(403).json({ status: 'error', message: 'Account is not active' });
    }

    req.userId = decoded.id;
    req.user = { id: decoded.id, role: user?.role || admin.role };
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
const optionalAuth = async (req, res, next) => {
  const token = extractBearerToken(req);
  
  if (token) {
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findById(decoded.id).select('role status');
      const admin = user ? null : await Admin.findById(decoded.id).select('role');
      if (user?.status === 'active' || admin) {
        req.userId = decoded.id;
        req.user = { id: decoded.id, role: user?.role || admin.role };
      }
    } catch (error) {
      // Continue without auth if token is invalid
    }
  }
  next();
};

// Admin-only access
const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      status: 'error',
      message: 'Admin access required'
    });
  }
  next();
};

// Moderator or Admin
const requireModerator = (req, res, next) => {
  if (!['moderator', 'admin'].includes(req.user?.role)) {
    return res.status(403).json({
      status: 'error',
      message: 'Moderator access required'
    });
  }
  next();
};

const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => requireAdmin(req, res, next));
};

module.exports = {
  verifyToken,
  optionalAuth,
  requireAdmin,
  requireModerator,
  verifyAdmin
};

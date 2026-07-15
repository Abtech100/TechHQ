/**
 * Authentication Controller
 * User registration, login, and token management
 * Location: server/features/auth/
 */
const User = require('./auth.model');
const jwt = require('jsonwebtoken');
const Admin = require("../../models/admin");
const { AVATAR_COLORS, TOKEN_EXPIRY } = require('../shared/constants/constants');
const { verifyTotp } = require('../../utils/mfa');

// Generate JWT token
const generateToken = (userId, role) => {
  const payload = {
    id: userId,
    role: role || 'user'
  };
  return jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: process.env.JWT_EXPIRY || TOKEN_EXPIRY
  });
};

exports.loginAdmin = async (req, res) => {
  try {
    const { email, password, mfaCode } = req.body;

    const admin = await Admin.findOne({ email }).select('+password +mfaSecret');

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found"
      });
    }

    let validPassword = await admin.matchPassword(password);

    if (!validPassword && password === admin.password) {
      if (!admin.mfaSecret) {
        return res.status(403).json({
          message: "MFA is not configured for this admin. Run npm run create-admin again."
        });
      }

      validPassword = true;
      admin.password = password;
      await admin.save();
    }

    if (!validPassword) {
      return res.status(400).json({
        message: "Invalid credentials"
      });
    }

    if (admin.mfaEnabled) {
      if (!admin.mfaSecret) {
        return res.status(403).json({
          message: "MFA is not configured for this admin. Run npm run create-admin again."
        });
      }

      if (!verifyTotp(admin.mfaSecret, mfaCode)) {
        return res.status(401).json({
          message: "Invalid MFA code"
        });
      }
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: "7d" }
    );

    res.json({
      status: 'success',
      data: {
        token,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Admin login failed'
    });
  }
};


/**
 * Register a new user
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(409).json({
        status: 'error',
        message: 'User with this email already exists'
      });
    }

    // Generate initials and avatar color
    const initials = name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    // Create new user
    user = new User({
      name,
      email,
      password,
      initials,
      avatarColor
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: {
        user: user.getPublicProfile(),
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Registration failed'
    });
  }
};

/**
 * User login
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user and select password field
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await user.matchPassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // Record login history
    const loginEntry = {
      timestamp: new Date(),
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent')
    };

    // Keep only last 10 entries
    user.loginHistory = [loginEntry, ...(user.loginHistory || [])].slice(0, 10);
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role);

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        user: user.getPublicProfile(),
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Login failed'
    });
  }
};

/**
 * Verify token
 * GET /api/auth/verify
 */
exports.verifyToken = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        user: user.getPublicProfile()
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Verification failed'
    });
  }
};

/**
 * Request password reset
 * POST /api/auth/forgot-password
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // In a real application, you would:
    // 1. Generate a reset token
    // 2. Send it via email
    // 3. Save token hash to database with expiry

    res.status(200).json({
      status: 'success',
      message: 'Password reset link sent to your email (feature in development)'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Password reset failed'
    });
  }
};

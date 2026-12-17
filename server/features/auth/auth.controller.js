const User = require('./auth.model');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Admin = require("../../models/admin");
const { AVATAR_COLORS, TOKEN_EXPIRY } = require('../shared/constants/constants');
const { verifyTotp } = require('../../utils/mfa');
const { signFileFields } = require('../../services/upload');
const { sendPasswordReset } = require('../../services/email');
const { publicErrorMessage } = require('../../utils/errors');

async function publicUserProfile(user) {
  return signFileFields(user.getPublicProfile(), ['avatar']);
}

async function privateUserProfile(user) {
  return signFileFields(user.getPrivateProfile(), ['avatar']);
}

function getJwtSecret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET must be configured');
  return process.env.JWT_SECRET;
}

// Generate JWT token
const generateToken = (userId, role) => {
  const payload = {
    id: userId,
    role: role || 'user'
  };
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRY || TOKEN_EXPIRY
  });
};

exports.loginAdmin = async (req, res) => {
  try {
    const { email, password, mfaCode } = req.body;

    const admin = await Admin.findOne({ email }).select('+password +mfaSecret');

    if (!admin) return res.status(401).json({ status: 'error', message: 'Invalid credentials' });

    const validPassword = await admin.matchPassword(password);

    if (!validPassword) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }

    if (admin.mfaEnabled) {
      if (!admin.mfaSecret) {
        return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
      }

      if (!verifyTotp(admin.mfaSecret, mfaCode)) {
        return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
      }
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role
      },
      getJwtSecret(),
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
      message: publicErrorMessage(error, 'Admin login failed')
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
        user: await privateUserProfile(user),
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Registration failed')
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

    if (user.status !== 'active') {
      return res.status(401).json({ status: 'error', message: 'Invalid email or password' });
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
        user: await privateUserProfile(user),
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Login failed')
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
        user: await privateUserProfile(user)
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Verification failed')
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
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.passwordResetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
      user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      try {
        await sendPasswordReset(user.email, token);
      } catch (emailError) {
        console.error('Password reset email failed:', emailError.message);
      }
    }

    res.status(202).json({
      status: 'success',
      message: 'If an account exists for that email, a reset link will be sent shortly.'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Password reset failed')
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const tokenHash = crypto.createHash('sha256').update(req.body.token).digest('hex');
    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: { $gt: new Date() }
    }).select('+password +passwordResetTokenHash +passwordResetExpires');

    if (!user) return res.status(400).json({ status: 'error', message: 'Reset link is invalid or expired' });

    user.password = req.body.password;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    res.status(200).json({ status: 'success', message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Password reset failed') });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('+password');
    if (!user || !(await user.matchPassword(req.body.currentPassword))) {
      return res.status(400).json({ status: 'error', message: 'Current password is incorrect' });
    }
    user.password = req.body.password;
    await user.save();
    res.status(200).json({ status: 'success', message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Password change failed') });
  }
};

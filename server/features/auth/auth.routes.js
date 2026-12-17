/**
 * Authentication Routes
 * Location: server/features/auth/
 */

const express = require('express');
const authController = require('./auth.controller');
const { verifyToken } = require('../../middleware/auth');
const {
  validateRegister,
  validateLogin,
  validateAdminLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
  handleValidationErrors
} = require('../../middleware/validation');
const router = express.Router();

// Public routes
router.post('/register', validateRegister, handleValidationErrors, authController.register);
router.post('/login', validateLogin, handleValidationErrors, authController.login);
router.options('/admin/login', (req, res) => {
  res.set('Allow', 'POST, OPTIONS').sendStatus(204);
});
router.post('/admin/login', validateAdminLogin, handleValidationErrors, authController.loginAdmin);
router.all('/admin/login', (req, res) => {
  res.set('Allow', 'POST, OPTIONS').status(405).json({
    status: 'error',
    message: 'Admin login only accepts POST requests'
  });
});
router.post('/forgot-password', validateForgotPassword, handleValidationErrors, authController.forgotPassword);
router.post('/reset-password', validateResetPassword, handleValidationErrors, authController.resetPassword);

// Protected routes
router.get('/verify', verifyToken, authController.verifyToken);
router.post('/change-password', verifyToken, validateChangePassword, handleValidationErrors, authController.changePassword);

module.exports = router;

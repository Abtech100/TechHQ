/**
 * Authentication Routes
 * Location: server/features/auth/
 */

const express = require('express');
const authController = require('./auth.controller');
const { verifyToken } = require('../../middleware/auth');
const { validateRegister, validateLogin, handleValidationErrors } = require('../../middleware/validation');
const router = express.Router();

// Public routes
router.post('/register', validateRegister, handleValidationErrors, authController.register);
router.post('/login', validateLogin, handleValidationErrors, authController.login);
router.post('/admin/login', validateLogin, handleValidationErrors, authController.loginAdmin);
router.post('/forgot-password', authController.forgotPassword);

// Protected routes
router.get('/verify', verifyToken, authController.verifyToken);

module.exports = router;

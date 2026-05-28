/**
 * Authentication Routes
 * Location: server/features/auth/
 */

const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const { verifyToken } = require('../../middleware/auth');
const { validateRegister, validateLogin, handleValidationErrors } = require('../../middleware/validation');

// Admin routes
const {
  registerAdmin,
  loginAdmin
} = require("../controllers/authController");

// Public routes
router.post('/register', validateRegister, handleValidationErrors, authController.register);
router.post('/login', validateLogin, handleValidationErrors, authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Protected routes
router.get('/verify', verifyToken, authController.verifyToken);

module.exports = router;

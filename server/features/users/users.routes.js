/**
 * Users Routes
 * Location: server/features/users/
 */

const express = require('express');
const router = express.Router();
const userController = require('./users.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');
const { validateIdParam, validatePasswordOnly, handleValidationErrors } = require('../../middleware/validation');

// Public routes
router.get('/top/contributors', userController.getTopContributors);
router.get('/:id', validateIdParam(), handleValidationErrors, userController.getUserProfile);

// Protected routes
router.put('/:id', verifyToken, validateIdParam(), handleValidationErrors, userController.updateUserProfile);
router.post('/:id/follow', verifyToken, validateIdParam(), handleValidationErrors, userController.followUser);

// Admin only routes
router.get('/', verifyToken, requireAdmin, userController.getAllUsers);
router.patch('/:id/admin', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, userController.updateUserAdmin);
router.post('/:id/reset-password', verifyToken, requireAdmin, validateIdParam(), validatePasswordOnly, handleValidationErrors, userController.resetUserPassword);
router.delete('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, userController.deleteUserAdmin);

module.exports = router;

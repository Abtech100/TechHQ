/**
 * Users Routes
 * Location: server/features/users/
 */

const express = require('express');
const router = express.Router();
const userController = require('./users.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

// Public routes
router.get('/top/contributors', userController.getTopContributors);
router.get('/:id', userController.getUserProfile);

// Protected routes
router.put('/:id', verifyToken, userController.updateUserProfile);
router.post('/:id/follow', verifyToken, userController.followUser);

// Admin only routes
router.get('/', verifyToken, requireAdmin, userController.getAllUsers);
router.patch('/:id/admin', verifyToken, requireAdmin, userController.updateUserAdmin);
router.post('/:id/reset-password', verifyToken, requireAdmin, userController.resetUserPassword);
router.delete('/:id', verifyToken, requireAdmin, userController.deleteUserAdmin);

module.exports = router;

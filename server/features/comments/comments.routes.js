/**
 * Comments Routes
 * Location: server/features/comments/
 */

const express = require('express');
const router = express.Router();
const commentController = require('./comments.controller');
const { verifyToken, optionalAuth, requireAdmin } = require('../../middleware/auth');
const { validateComment, validateIdParam, handleValidationErrors } = require('../../middleware/validation');

// Get comments for a post (public)
router.get('/', verifyToken, requireAdmin, commentController.getAllComments);
router.get('/post/:postId', validateIdParam('postId'), handleValidationErrors, optionalAuth, commentController.getPostComments);

// Protected routes
router.post('/', verifyToken, validateComment, handleValidationErrors, commentController.createComment);
router.put('/:id', verifyToken, validateIdParam(), validateComment[0], handleValidationErrors, commentController.updateComment);
router.delete('/:id', verifyToken, validateIdParam(), handleValidationErrors, commentController.deleteComment);
router.post('/:id/like', verifyToken, validateIdParam(), handleValidationErrors, commentController.likeComment);

module.exports = router;

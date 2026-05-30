/**
 * Comments Routes
 * Location: server/features/comments/
 */

const express = require('express');
const router = express.Router();
const commentController = require('./comments.controller');
const { verifyToken, optionalAuth, requireAdmin } = require('../../middleware/auth');
const { validateComment, handleValidationErrors } = require('../../middleware/validation');

// Get comments for a post (public)
router.get('/', verifyToken, requireAdmin, commentController.getAllComments);
router.get('/post/:postId', optionalAuth, commentController.getPostComments);

// Protected routes
router.post('/', verifyToken, validateComment, handleValidationErrors, commentController.createComment);
router.put('/:id', verifyToken, commentController.updateComment);
router.delete('/:id', verifyToken, commentController.deleteComment);
router.post('/:id/like', verifyToken, commentController.likeComment);

module.exports = router;

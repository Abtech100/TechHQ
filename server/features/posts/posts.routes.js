/**
 * Posts Routes
 * Location: server/features/posts/
 */

const express = require('express');
const router = express.Router();
const postController = require('./posts.controller');
const { verifyToken, optionalAuth, requireAdmin } = require('../../middleware/auth');
const { validatePost, validateIdParam, handleValidationErrors } = require('../../middleware/validation');

// Public routes
router.get('/', optionalAuth, postController.getPosts);
router.get('/trending/all', postController.getTrendingPosts);
router.get('/:id', validateIdParam(), handleValidationErrors, optionalAuth, postController.getPost);

// Protected routes
router.post('/', verifyToken, validatePost, handleValidationErrors, postController.createPost);
router.put('/:id', verifyToken, validateIdParam(), validatePost, handleValidationErrors, postController.updatePost);
router.delete('/:id', verifyToken, validateIdParam(), handleValidationErrors, postController.deletePost);
router.post('/:id/like', verifyToken, validateIdParam(), handleValidationErrors, postController.likePost);

module.exports = router;

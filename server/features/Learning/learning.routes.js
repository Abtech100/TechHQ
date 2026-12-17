const express = require('express');
const router = express.Router();
const controller = require('./learningController');
const { verifyToken, optionalAuth, requireAdmin } = require('../../middleware/auth');
const { validateIdParam, handleValidationErrors } = require('../../middleware/validation');

// Public routes
router.get('/', optionalAuth, controller.getResources);
router.get('/roadmaps', optionalAuth, controller.getRoadmaps);
router.get('/challenges', optionalAuth, controller.getChallenges);
router.post('/progress', verifyToken, controller.updateProgress);
router.get('/progress', verifyToken, controller.getUserProgress);
router.delete('/progress/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.deleteProgress);
router.post('/roadmaps', verifyToken, requireAdmin, controller.createRoadmap);
router.put('/roadmaps/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.updateRoadmap);
router.delete('/roadmaps/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.deleteRoadmap);
router.post('/challenges', verifyToken, requireAdmin, controller.createChallenge);
router.put('/challenges/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.updateChallenge);
router.delete('/challenges/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.deleteChallenge);

// Admin routes
router.post('/', verifyToken, requireAdmin, controller.createResource);
router.put('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.updateResource);
router.delete('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.deleteResource);

router.get('/:id', optionalAuth, validateIdParam(), handleValidationErrors, controller.getResource);

module.exports = router;

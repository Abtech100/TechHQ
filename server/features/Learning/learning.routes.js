const express = require('express');
const router = express.Router();
const controller = require('./learningController');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

// Public routes
router.get('/', controller.getResources);
router.get('/roadmaps', controller.getRoadmaps);
router.get('/challenges', controller.getChallenges);
router.post('/progress', verifyToken, controller.updateProgress);
router.get('/progress', verifyToken, controller.getUserProgress);
router.delete('/progress/:id', verifyToken, requireAdmin, controller.deleteProgress);
router.post('/roadmaps', verifyToken, requireAdmin, controller.createRoadmap);
router.put('/roadmaps/:id', verifyToken, requireAdmin, controller.updateRoadmap);
router.delete('/roadmaps/:id', verifyToken, requireAdmin, controller.deleteRoadmap);
router.post('/challenges', verifyToken, requireAdmin, controller.createChallenge);
router.put('/challenges/:id', verifyToken, requireAdmin, controller.updateChallenge);
router.delete('/challenges/:id', verifyToken, requireAdmin, controller.deleteChallenge);

// Admin routes
router.post('/', verifyToken, requireAdmin, controller.createResource);
router.put('/:id', verifyToken, requireAdmin, controller.updateResource);
router.delete('/:id', verifyToken, requireAdmin, controller.deleteResource);

router.get('/:id', controller.getResource);

module.exports = router;

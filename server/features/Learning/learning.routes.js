const express = require('express');
const router = express.Router();
const controller = require('./learningController');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

// Public routes
router.get('/', controller.getResources);
router.get('/:id', controller.getResource);

// Admin routes
router.post('/', requireAdmin, controller.createResource);
router.put('/:id', requireAdmin, controller.updateResource);
router.delete('/:id', requireAdmin, controller.deleteResource);

module.exports = router;
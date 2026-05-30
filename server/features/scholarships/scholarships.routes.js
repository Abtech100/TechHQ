const express = require('express');
const router = express.Router();
const controller = require('./scholarships.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

router.get('/', controller.getAllScholarships);
router.post('/:id/click', controller.trackClick);

// Admin only routes
router.post('/', verifyToken, requireAdmin, controller.createScholarship);
router.put('/:id', verifyToken, requireAdmin, controller.updateScholarship);
router.delete('/:id', verifyToken, requireAdmin, controller.deleteScholarship);

module.exports = router;

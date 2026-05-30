const express = require('express');
const router = express.Router();
const controller = require('./reports.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

router.post('/', verifyToken, controller.createReport);

// Admin only routes
router.get('/', verifyToken, requireAdmin, controller.getAllReports);
router.put('/:id', verifyToken, requireAdmin, controller.updateReport);
router.delete('/:id', verifyToken, requireAdmin, controller.deleteReport);

module.exports = router;

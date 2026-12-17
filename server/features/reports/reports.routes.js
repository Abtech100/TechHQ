const express = require('express');
const router = express.Router();
const controller = require('./reports.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');
const { validateReport, validateReportUpdate, validateIdParam, handleValidationErrors } = require('../../middleware/validation');

router.post('/', verifyToken, validateReport, handleValidationErrors, controller.createReport);

// Admin only routes
router.get('/', verifyToken, requireAdmin, controller.getAllReports);
router.put('/:id', verifyToken, requireAdmin, validateIdParam(), validateReportUpdate, handleValidationErrors, controller.updateReport);
router.delete('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.deleteReport);

module.exports = router;

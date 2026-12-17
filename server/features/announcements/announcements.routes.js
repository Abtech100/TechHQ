const express = require('express');
const router = express.Router();
const controller = require('./announcements.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');
const { validateAnnouncement, validateIdParam, handleValidationErrors } = require('../../middleware/validation');

router.get('/active', controller.getActiveAnnouncements);

// Admin only routes
router.get('/', verifyToken, requireAdmin, controller.getAllAnnouncements);
router.post('/', verifyToken, requireAdmin, validateAnnouncement, handleValidationErrors, controller.createAnnouncement);
router.put('/:id', verifyToken, requireAdmin, validateIdParam(), validateAnnouncement, handleValidationErrors, controller.updateAnnouncement);
router.delete('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.deleteAnnouncement);

module.exports = router;

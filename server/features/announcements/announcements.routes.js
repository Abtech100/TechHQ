const express = require('express');
const router = express.Router();
const controller = require('./announcements.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

router.get('/active', controller.getActiveAnnouncements);

// Admin only routes
router.get('/', verifyToken, requireAdmin, controller.getAllAnnouncements);
router.post('/', verifyToken, requireAdmin, controller.createAnnouncement);
router.put('/:id', verifyToken, requireAdmin, controller.updateAnnouncement);
router.delete('/:id', verifyToken, requireAdmin, controller.deleteAnnouncement);

module.exports = router;

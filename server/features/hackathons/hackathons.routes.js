const express = require('express');
const router = express.Router();
const controller = require('./hackathons.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

router.get('/', controller.getAllHackathons);
router.post('/:id/click', controller.trackClick);

// Admin only routes
router.post('/', verifyToken, requireAdmin, controller.createHackathon);
router.put('/:id', verifyToken, requireAdmin, controller.updateHackathon);
router.delete('/:id', verifyToken, requireAdmin, controller.deleteHackathon);

module.exports = router;

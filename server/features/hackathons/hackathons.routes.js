const express = require('express');
const router = express.Router();
const controller = require('./hackathons.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');
const { validateIdParam, handleValidationErrors } = require('../../middleware/validation');

router.get('/', controller.getAllHackathons);
router.post('/:id/click', validateIdParam(), handleValidationErrors, controller.trackClick);

// Admin only routes
router.post('/', verifyToken, requireAdmin, controller.createHackathon);
router.put('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.updateHackathon);
router.delete('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.deleteHackathon);

module.exports = router;

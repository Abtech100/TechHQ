const express = require('express');
const router = express.Router();
const controller = require('./settings.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

router.get('/public', controller.getPublicSettings);
router.get('/:key', verifyToken, requireAdmin, controller.getSetting);

// Admin only routes
router.get('/', verifyToken, requireAdmin, controller.getAllSettings);
router.post('/', verifyToken, requireAdmin, controller.updateSettings);

module.exports = router;

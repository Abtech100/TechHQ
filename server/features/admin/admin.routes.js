const express = require('express');
const router = express.Router();
const controller = require('./admin.controller');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

router.use(verifyToken);
router.use(requireAdmin);

router.get('/stats', controller.getDashboardStats);
router.get('/analytics', controller.getAnalytics);
router.get('/tags', controller.getTagStats);
router.patch('/tags/rename', controller.renameTag);
router.patch('/tags/merge', controller.mergeTags);

module.exports = router;

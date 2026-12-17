const express = require("express");
const router = express.Router();
const uploadService = require("../../services/upload");
const { upload } = uploadService;
const controller = require("./scholarships.controller");
const { verifyToken, requireAdmin } = require("../../middleware/auth");
const { validateIdParam, handleValidationErrors } = require('../../middleware/validation');

// Public routes
router.get('/', controller.getAllScholarships);
router.post('/:id/click', validateIdParam(), handleValidationErrors, controller.trackClick);

// Admin only routes
router.post('/', verifyToken, requireAdmin, upload.single("file"), controller.createScholarship);

router.put('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.updateScholarship);
router.delete('/:id', verifyToken, requireAdmin, validateIdParam(), handleValidationErrors, controller.deleteScholarship);

module.exports = router;

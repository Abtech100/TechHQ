const express = require("express");
const router = express.Router();
const uploadService = require("../../services/upload");
const { upload, uploadFileToS3, signFileFields } = uploadService;
const Scholarship = require("../../models/Scholarship");
const controller = require("./scholarships.controller");
const { verifyToken, requireAdmin } = require("../../middleware/auth"); // adjust path as needed
const cache = require("../../services/cache");

// Public routes
router.get('/', controller.getAllScholarships);
router.post('/:id/click', controller.trackClick);

// Admin only routes
router.post('/', verifyToken, requireAdmin, upload.single("file"), async (req, res) => {
    try {
        let fileInfo;
        if (req.file) {
            fileInfo = await uploadFileToS3(req.file.buffer, req.file.originalname, req.file.mimetype);
        }
        const doc = new Scholarship({
            ...req.body,
            fileUrl: fileInfo?.url,
            fileKey: fileInfo?.key
        });
        await doc.save();
        cache.del('scholarships:public:');
        res.status(201).json({ status: 'success', data: { scholarship: signFileFields(doc, ['image', 'fileUrl']) } });
    } catch (err) {
        const status = err.name === 'ValidationError' ? 400 : 500;
        res.status(status).json({ status: 'error', message: err.message });
    }
});

router.put('/:id', verifyToken, requireAdmin, controller.updateScholarship);
router.delete('/:id', verifyToken, requireAdmin, controller.deleteScholarship);

module.exports = router;

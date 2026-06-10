// routes/scholarships.js
const express = require('express');
const multer = require('multer');
const { GridFsStorage } = require('multer-gridfs-storage');
const mongoose = require('mongoose');
const router = express.Router();

// GridFS Setup (best for MongoDB)
const storage = new GridFsStorage({
  url: process.env.MONGODB_URI || 'mongodb://localhost:27017/techhq',
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true
  },
  file: (req, file) => ({
    bucketName: 'scholarships',
    filename: `${Date.now()}-${file.originalname}`
  })
});

const upload = multer({ storage });

// Upload endpoint
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    res.json({
      success: true,
      url: `/uploads/${req.file.filename}`,   // or store full GridFS id
      filename: req.file.filename,
      id: req.file.id
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const scholarshipSchema = new mongoose.Schema({
  title: { type: String, required: true },
  org: { type: String, required: true },
  logo: { type: String, default: '🎓' },
  amount: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  type: { type: String, enum: ['Full Ride', 'Partial', 'Fellowship', 'Grant'], default: 'Partial' },
  status: { type: String, enum: ['open', 'closing', 'closed'], default: 'open' },
  featured: { type: Boolean, default: false },
  deadline: { type: Date, required: true },
  opened: { type: Date, default: Date.now },
  region: { type: String, default: 'global' },
  field: { type: String, default: 'cs' },
  tags: [{ type: String }],
  description: { type: String },
  requirements: [{ type: String }],
  link: { type: String, default: '#' },
  clicks: { type: Number, default: 0 }
}, { timestamps: true });

const Scholarship = mongoose.models.Scholarship || mongoose.model('Scholarship', scholarshipSchema);
module.exports = Scholarship;
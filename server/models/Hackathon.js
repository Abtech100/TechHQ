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
    bucketName: 'hackathons',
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

const hackathonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  org: { type: String, required: true },
  emoji: { type: String, default: '⚡' },
  color: { type: String, default: 'linear-gradient(135deg, #ff2d78, #f59e0b)' },
  status: { type: String, enum: ['open', 'ongoing', 'upcoming', 'closed'], default: 'open' },
  mode: { type: String, enum: ['online', 'in-person', 'hybrid'], default: 'online' },
  region: { type: String, default: 'global' },
  tracks: [{ type: String }],
  prize: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  prizeLabel: { type: String },
  teamMin: { type: Number, default: 1 },
  teamMax: { type: Number, default: 5 },
  deadline: { type: Date, required: true },
  startDate: { type: Date },
  endDate: { type: Date },
  featured: { type: Boolean, default: false },
  participants: { type: Number, default: 0 },
  description: { type: String },
  requirements: [{ type: String }],
  link: { type: String, default: '#' },
  clicks: { type: Number, default: 0 }
}, { timestamps: true });

const Hackathon = mongoose.models.Hackathon || mongoose.model('Hackathon', hackathonSchema);
module.exports = Hackathon; 
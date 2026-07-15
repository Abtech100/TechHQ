const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String, required: true },
  schedule: { type: Date },
  status: { type: String, enum: ['draft', 'scheduled', 'published', 'archived'], default: 'draft' },
  targetSegment: { type: String, default: 'all' }, // all, scholarship_subscribers, etc.
  image: { type: String, default: '' },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }
}, { timestamps: true });

module.exports = mongoose.model('Announcement', announcementSchema);

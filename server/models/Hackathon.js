const mongoose = require('mongoose');

const hackathonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  org: { type: String, required: true, trim: true },
  emoji: { type: String, default: '⚡' },
  color: { type: String, default: 'linear-gradient(135deg, #ff2d78, #f59e0b)' },
  status: { type: String, enum: ['open', 'ongoing', 'upcoming', 'closed'], default: 'open' },
  mode: { type: String, enum: ['online', 'in-person', 'hybrid'], default: 'online' },
  region: { type: String, default: 'global' },
  tracks: [{ type: String, trim: true }],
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
  description: { type: String, default: '' },
  requirements: [{ type: String }],
  image: { type: String, default: '' },
  link: { type: String, default: '#' },
  clicks: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.models.Hackathon || mongoose.model('Hackathon', hackathonSchema);

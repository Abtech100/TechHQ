const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema({
  title: { type: String, required: true },
  desc: { type: String, required: true },
  icon: String,
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'] },
  weeks: Number,
  progress: { type: Number, default: 0 },
  topics: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
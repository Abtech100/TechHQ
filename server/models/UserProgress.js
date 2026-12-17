const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  roadmapId: { type: mongoose.Schema.Types.ObjectId, ref: 'Learning' },
  challengeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Learning' },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  completed: { type: Boolean, default: false },
  lastUpdated: { type: Date, default: Date.now },
  xpEarned: { type: Number, default: 0 }
}, { timestamps: true });

userProgressSchema.index({ user: 1, roadmapId: 1 }, { unique: true, sparse: true });
userProgressSchema.index({ user: 1, challengeId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('UserProgress', userProgressSchema);

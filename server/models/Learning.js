const mongoose = require('mongoose');

const learningSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  provider: { type: String, default: '' },
  link: { type: String, default: '#' },
  type: {
    type: String,
    enum: ['course', 'tutorial', 'documentation', 'video', 'article', 'book', 'roadmap', 'challenge'],
    default: 'article'
  },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  category: { type: String, default: 'coding' },
  estimatedWeeks: { type: Number, default: 8 },
  steps: [{ type: String }],
  xpReward: { type: Number, default: 50 },
  instructions: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published' },
  featured: { type: Boolean, default: false },
  tags: [{ type: String }],
  image: { type: String, default: '' },
  clicks: { type: Number, default: 0 },
  enrollments: { type: Number, default: 0 },
  completions: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.models.Learning || mongoose.model('Learning', learningSchema);

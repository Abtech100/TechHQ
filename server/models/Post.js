const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters'],
    minlength: [5, 'Title must be at least 5 characters']
  },
  content: {
    type: String,
    required: [true, 'Please provide content'],
    minlength: [10, 'Content must be at least 10 characters'],
    maxlength: [5000, 'Content cannot exceed 5000 characters']
  },
  excerpt: { type: String, maxlength: [500, 'Excerpt cannot exceed 500 characters'] },
  category: {
    type: String,
    enum: ['news', 'scholarship', 'hackathon', 'learning', 'community'],
    required: [true, 'Please select a category']
  },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  featured: { type: Boolean, default: false },
  tags: [{ type: String, trim: true }],
  sourceUrl: { type: String, trim: true },
  image: { type: String, trim: true, default: '' },
  coverImage: { type: String, trim: true, default: '' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likesCount: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  commentsCount: { type: Number, default: 0 },
  published: { type: Boolean, default: true }
}, { timestamps: true });

postSchema.index({ category: 1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ tags: 1 });
postSchema.index({ title: 'text', content: 'text' });

postSchema.pre('save', function(next) {
  if (!this.excerpt) {
    this.excerpt = `${this.content.substring(0, 497).trim()}...`;
  }
  next();
});

module.exports = mongoose.models.Post || mongoose.model('Post', postSchema);

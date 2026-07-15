/**
 * Post Model - Tech news, articles, and updates
 * Location: server/features/posts/
 */

const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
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
    excerpt: {
      type: String,
      maxlength: [500, 'Excerpt cannot exceed 500 characters']
    },
    category: {
      type: String,
      enum: ['news', 'scholarship', 'hackathon', 'learning', 'community'],
      required: [true, 'Please select a category']
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    featured: {
      type: Boolean,
      default: false
    },
    tags: [{
      type: String,
      trim: true
    }],
    sourceUrl: {
      type: String,
      trim: true
    },
    image: {
      type: String,
      trim: true
    },
    coverImage: {
      type: String,
      trim: true
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    likesCount: {
      type: Number,
      default: 0
    },
    views: {
      type: Number,
      default: 0
    },
    commentsCount: {
      type: Number,
      default: 0
    },
    published: {
      type: Boolean,
      default: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Create compound index for efficient queries
postSchema.index({ category: 1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ tags: 1 });
postSchema.index({ title: 'text', content: 'text' }); // Full-text search

// Pre-save hook to generate excerpt if not provided
postSchema.pre('save', function(next) {
  if (!this.excerpt) {
    this.excerpt = this.content.substring(0, 500).trim() + '...';
  }
  next();
});

// Method to get post with author details
postSchema.statics.getWithAuthor = async function(id) {
  return this.findById(id)
    .populate({
      path: 'author',
      select: 'name email avatar initials avatarColor isVerified'
    })
    .populate({
      path: 'likes',
      select: 'name'
    });
};

module.exports = mongoose.models.Post || mongoose.model('Post', postSchema);

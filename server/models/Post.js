/**
 * Post Model - Tech news, articles, and updates
 */
// routes/posts.js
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
    bucketName: 'posts',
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
    status: {
      type: String,
      enum: ['draft', 'published', 'archived', 'pending'],
      default: 'published'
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
      select: 'name email'
    });
};

const Post = mongoose.models.Post || mongoose.model('Post', postSchema);
module.exports = Post;
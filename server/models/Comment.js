/**
 * Comment Model - Nested comments on posts
 */

const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, 'Please provide comment content'],
      minlength: [1, 'Comment must have content'],
      maxlength: [1000, 'Comment cannot exceed 1000 characters']
    },
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      default: null
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    likesCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['approved', 'pending', 'hidden', 'flagged'],
      default: 'approved'
    },
    approved: {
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

// Index for efficient queries
commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ author: 1 });
commentSchema.index({ parentComment: 1 });

// Get comment with nested replies
commentSchema.statics.getWithReplies = async function(postId) {
  return this.find({
    post: postId,
    parentComment: null,
    approved: true
  })
    .populate({
      path: 'author',
      select: 'name email avatar initials avatarColor isVerified'
    })
    .populate({
      path: 'likes',
      select: 'name'
    })
    .populate({
      path: 'parentComment',
      populate: {
        path: 'author',
        select: 'name email avatar initials avatarColor'
      }
    })
    .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Comment', commentSchema);

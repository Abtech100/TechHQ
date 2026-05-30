/**
 * Comments Controller
 * Handle post comments and discussions
 * Location: server/features/comments/
 */

const Comment = require('./comments.model');
const Post = require('../posts/posts.model');

/**
 * Get all comments for admin moderation
 * GET /api/comments
 */
exports.getAllComments = async (req, res) => {
  try {
    const { page = 1, limit = 50, search, approved } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter = {};

    if (search) filter.content = { $regex: search, $options: 'i' };
    if (approved === 'true') filter.approved = true;
    if (approved === 'false') filter.approved = false;

    const comments = await Comment.find(filter)
      .populate({ path: 'author', select: 'name email avatar initials avatarColor isVerified role status' })
      .populate({ path: 'post', select: 'title category' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Comment.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: {
        comments,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch comments'
    });
  }
};

/**
 * Create a new comment
 * POST /api/comments
 */
exports.createComment = async (req, res) => {
  try {
    const { content, post, parentComment } = req.body;

    // Verify post exists
    const postExists = await Post.findById(post);
    if (!postExists) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    // Verify parent comment exists if replying
    if (parentComment) {
      const parentExists = await Comment.findById(parentComment);
      if (!parentExists) {
        return res.status(404).json({
          status: 'error',
          message: 'Parent comment not found'
        });
      }
    }

    const comment = new Comment({
      content,
      post,
      author: req.userId,
      parentComment: parentComment || null
    });

    await comment.save();
    await comment.populate({
      path: 'author',
      select: 'name email avatar initials avatarColor isVerified'
    });

    // Update post comments count
    await Post.findByIdAndUpdate(post, { $inc: { commentsCount: 1 } });

    res.status(201).json({
      status: 'success',
      message: 'Comment created successfully',
      data: { comment }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to create comment'
    });
  }
};

/**
 * Get comments for a post
 * GET /api/posts/:postId/comments
 */
exports.getPostComments = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const comments = await Comment.find({
      post: req.params.postId,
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
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get nested replies for each comment
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await Comment.find({
          parentComment: comment._id,
          approved: true
        })
          .populate({
            path: 'author',
            select: 'name email avatar initials avatarColor isVerified'
          })
          .sort({ createdAt: 1 });

        return {
          ...comment.toObject(),
          replies
        };
      })
    );

    const total = await Comment.countDocuments({
      post: req.params.postId,
      parentComment: null,
      approved: true
    });

    res.status(200).json({
      status: 'success',
      data: {
        comments: commentsWithReplies,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch comments'
    });
  }
};

/**
 * Update a comment
 * PUT /api/comments/:id
 */
exports.updateComment = async (req, res) => {
  try {
    const { content, approved } = req.body;

    let comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        status: 'error',
        message: 'Comment not found'
      });
    }

    // Check authorization
    if (comment.author.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to update this comment'
      });
    }

    if (content) comment.content = content;
    if (req.user.role === 'admin' && typeof approved === 'boolean') {
      comment.approved = approved;
    }
    await comment.save();

    res.status(200).json({
      status: 'success',
      message: 'Comment updated successfully',
      data: { comment }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update comment'
    });
  }
};

/**
 * Delete a comment
 * DELETE /api/comments/:id
 */
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        status: 'error',
        message: 'Comment not found'
      });
    }

    // Check authorization
    if (comment.author.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this comment'
      });
    }

    const postId = comment.post;
    await Comment.findByIdAndDelete(req.params.id);

    // Update post comments count
    await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: -1 } });

    res.status(200).json({
      status: 'success',
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to delete comment'
    });
  }
};

/**
 * Like/Unlike a comment
 * POST /api/comments/:id/like
 */
exports.likeComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        status: 'error',
        message: 'Comment not found'
      });
    }

    const userLiked = comment.likes.includes(req.userId);

    if (userLiked) {
      comment.likes = comment.likes.filter(id => id.toString() !== req.userId);
      comment.likesCount = Math.max(0, comment.likesCount - 1);
    } else {
      comment.likes.push(req.userId);
      comment.likesCount++;
    }

    await comment.save();

    res.status(200).json({
      status: 'success',
      message: userLiked ? 'Comment unliked' : 'Comment liked',
      data: {
        likesCount: comment.likesCount,
        liked: !userLiked
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to like comment'
    });
  }
};

/**
 * Comments Controller
 * Handle post comments and discussions
 * Location: server/features/comments/
 */

const Comment = require('./comments.model');
const Post = require('../posts/posts.model');
const Setting = require('../../models/Setting');
const { parsePagination, escapeRegex } = require('../../middleware/validation');
const cache = require('../../services/cache');
const { publicErrorMessage } = require('../../utils/errors');

/**
 * Get all comments for admin moderation
 * GET /api/comments
 */
exports.getAllComments = async (req, res) => {
  try {
    const { page = 1, limit = 50, search, approved } = req.query;
    const pagination = parsePagination({ page, limit }, { defaultLimit: 50 });
    const filter = {};

    if (search) filter.content = { $regex: escapeRegex(search), $options: 'i' };
    if (approved === 'true') filter.approved = true;
    if (approved === 'false') filter.approved = false;

    const comments = await Comment.find(filter)
      .populate({ path: 'author', select: 'name avatar initials avatarColor isVerified role status' })
      .populate({ path: 'post', select: 'title category' })
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit);

    const total = await Comment.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: {
        comments,
        pagination: {
          total,
          page: pagination.page,
          limit: pagination.limit,
          pages: Math.ceil(total / pagination.limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to fetch comments')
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
    if (!postExists || (!postExists.published && req.user?.role !== 'admin')) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    // Verify parent comment exists if replying
    if (parentComment) {
      const parentExists = await Comment.findOne({ _id: parentComment, post });
      if (!parentExists) {
        return res.status(404).json({
          status: 'error',
          message: 'Parent comment not found'
        });
      }
    }

    const filterSetting = await Setting.findOne({ key: 'keywordFilters' }).lean();
    const filters = Array.isArray(filterSetting?.value)
      ? filterSetting.value.map(value => String(value).toLowerCase()).filter(Boolean)
      : [];
    const approved = req.user?.role === 'admin' || !filters.some(filter => content.toLowerCase().includes(filter));

    const comment = new Comment({
      content,
      post,
      author: req.userId,
      parentComment: parentComment || null,
      approved
    });

    await comment.save();
    await comment.populate({
      path: 'author',
      select: 'name avatar initials avatarColor isVerified'
    });

    // Update post comments count
    await Post.findByIdAndUpdate(post, { $inc: { commentsCount: 1 } });
    cache.del('posts:public:');

    res.status(201).json({
      status: 'success',
      message: 'Comment created successfully',
      data: { comment }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to create comment')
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
    const pagination = parsePagination({ page, limit });

    const comments = await Comment.find({
      post: req.params.postId,
      parentComment: null,
      approved: true
    })
      .populate({
        path: 'author',
        select: 'name avatar initials avatarColor isVerified'
      })
      .populate({
        path: 'likes',
        select: 'name'
      })
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit);

    // Get nested replies for each comment
    const replies = await Comment.find({ parentComment: { $in: comments.map(comment => comment._id) }, approved: true })
      .populate({ path: 'author', select: 'name avatar initials avatarColor isVerified' })
      .sort({ createdAt: 1 });
    const repliesByParent = replies.reduce((result, reply) => {
      const key = reply.parentComment.toString();
      (result[key] ||= []).push(reply);
      return result;
    }, {});
    const commentsWithReplies = comments.map(comment => ({ ...comment.toObject(), replies: repliesByParent[comment._id.toString()] || [] }));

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
          page: pagination.page,
          limit: pagination.limit,
          pages: Math.ceil(total / pagination.limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to fetch comments')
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
      message: publicErrorMessage(error, 'Failed to update comment')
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
    const idsToDelete = [comment._id];
    for (let index = 0; index < idsToDelete.length; index += 1) {
      const children = await Comment.find({ parentComment: idsToDelete[index] }).select('_id').lean();
      idsToDelete.push(...children.map(child => child._id));
    }
    const { deletedCount } = await Comment.deleteMany({ _id: { $in: idsToDelete } });

    // Update post comments count
    await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: -(deletedCount || 0) } });
    cache.del('posts:public:');

    res.status(200).json({
      status: 'success',
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to delete comment')
    });
  }
};

/**
 * Like/Unlike a comment
 * POST /api/comments/:id/like
 */
exports.likeComment = async (req, res) => {
  try {
    let comment = await Comment.findOneAndUpdate(
      { _id: req.params.id, likes: req.userId },
      { $pull: { likes: req.userId }, $inc: { likesCount: -1 } },
      { new: true }
    );
    const userLiked = Boolean(comment);
    if (!comment) {
      comment = await Comment.findOneAndUpdate(
        { _id: req.params.id, likes: { $ne: req.userId } },
        { $addToSet: { likes: req.userId }, $inc: { likesCount: 1 } },
        { new: true }
      );
    }
    if (!comment) return res.status(404).json({ status: 'error', message: 'Comment not found' });

    res.status(200).json({
      status: 'success',
      message: userLiked ? 'Comment unliked' : 'Comment liked',
      data: {
        likesCount: Math.max(0, comment.likesCount),
        liked: !userLiked
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to like comment')
    });
  }
};

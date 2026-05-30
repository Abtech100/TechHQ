/**
 * Posts Controller
 * Handle post CRUD operations
 * Location: server/features/posts/
 */

const Post = require('./posts.model');
const User = require('../auth/auth.model');
const Comment = require('../comments/comments.model');

/**
 * Create a new post
 * POST /api/posts
 */
exports.createPost = async (req, res) => {
  try {
    const { title, content, category, tags, sourceUrl } = req.body;
    const excerpt = content.substring(0, 500).trim() + '...';

    const post = new Post({
      title,
      content,
      excerpt,
      category,
      author: req.userId,
      tags: tags || [],
      sourceUrl
    });

    await post.save();

    // Update user posts count
    await User.findByIdAndUpdate(req.userId, { $inc: { postsCount: 1 } });

    // Populate author details
    await post.populate({
      path: 'author',
      select: 'name email avatar initials avatarColor isVerified'
    });

    res.status(201).json({
      status: 'success',
      message: 'Post created successfully',
      data: { post }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to create post'
    });
  }
};

/**
 * Get all posts with filters
 * GET /api/posts
 */
exports.getPosts = async (req, res) => {
  try {
    const { category, sortBy, page = 1, limit = 10, search } = req.query;

    let filter = { published: true };
    if (req.user?.role === 'admin' && req.query.includeUnpublished === 'true') {
      filter = {};
    }
    if (category) filter.category = category;
    if (req.user?.role === 'admin' && req.query.status) {
      filter.published = req.query.status === 'published';
    }

    // Search functionality
    if (search) {
      filter.$text = { $search: search };
    }

    // Sorting
    let sort = { createdAt: -1 }; // Default: newest first
    if (sortBy === 'popular') sort = { likesCount: -1, createdAt: -1 };
    if (sortBy === 'trending') sort = { views: -1, createdAt: -1 };

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const posts = await Post.find(filter)
      .populate({
        path: 'author',
        select: 'name email avatar initials avatarColor isVerified'
      })
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Post.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: {
        posts,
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
      message: error.message || 'Failed to fetch posts'
    });
  }
};

/**
 * Get single post
 * GET /api/posts/:id
 */
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate({
        path: 'author',
        select: 'name email avatar initials avatarColor isVerified'
      })
      .populate({
        path: 'likes',
        select: 'name email'
      });

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    // Increment view count
    await Post.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.status(200).json({
      status: 'success',
      data: { post }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch post'
    });
  }
};

/**
 * Update post
 * PUT /api/posts/:id
 */
exports.updatePost = async (req, res) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    // Check authorization
    if (post.author.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to update this post'
      });
    }

    // Update only allowed fields
    const { title, content, category, tags, featured, published } = req.body;
    if (title) post.title = title;
    if (content) {
      post.content = content;
      post.excerpt = content.substring(0, 500).trim() + '...';
    }
    if (category) post.category = category;
    if (tags) post.tags = tags;
    if (req.user.role === 'admin' && typeof featured === 'boolean') {
      post.featured = featured;
    }
    if (req.user.role === 'admin' && typeof published === 'boolean') {
      post.published = published;
    }

    await post.save();

    res.status(200).json({
      status: 'success',
      message: 'Post updated successfully',
      data: { post }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update post'
    });
  }
};

/**
 * Delete post
 * DELETE /api/posts/:id
 */
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    // Check authorization
    if (post.author.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this post'
      });
    }

    await Comment.deleteMany({ post: req.params.id });
    await Post.findByIdAndDelete(req.params.id);

    // Update user posts count
    await User.findByIdAndUpdate(post.author, { $inc: { postsCount: -1 } });

    res.status(200).json({
      status: 'success',
      message: 'Post deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to delete post'
    });
  }
};

/**
 * Like/Unlike a post
 * POST /api/posts/:id/like
 */
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    const userLiked = post.likes.includes(req.userId);

    if (userLiked) {
      // Unlike
      post.likes = post.likes.filter(id => id.toString() !== req.userId);
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      // Like
      post.likes.push(req.userId);
      post.likesCount++;
    }

    await post.save();

    res.status(200).json({
      status: 'success',
      message: userLiked ? 'Post unliked' : 'Post liked',
      data: {
        likesCount: post.likesCount,
        liked: !userLiked
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to like post'
    });
  }
};

/**
 * Get trending posts
 * GET /api/posts/trending/all
 */
exports.getTrendingPosts = async (req, res) => {
  try {
    const posts = await Post.find({ published: true })
      .populate({
        path: 'author',
        select: 'name email avatar initials avatarColor isVerified'
      })
      .sort({ views: -1, likesCount: -1 })
      .limit(10);

    res.status(200).json({
      status: 'success',
      data: { posts }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch trending posts'
    });
  }
};

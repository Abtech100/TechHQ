/**
 * Posts Controller
 * Handle post CRUD operations
 * Location: server/features/posts/
 */

const Post = require('./posts.model');
const User = require('../auth/auth.model');
const Comment = require('../comments/comments.model');
const { signFileFields, signFileList } = require('../../services/upload');
const cache = require('../../services/cache');
const { parsePagination } = require('../../middleware/validation');
const { publicErrorMessage } = require('../../utils/errors');

const POST_EDIT_WINDOW_MS = 15 * 60 * 1000;

function clearPostsCache() {
  cache.del('posts:public:');
}

/**
 * Create a new post
 * POST /api/posts
 */
exports.createPost = async (req, res) => {
  try {
    const { title, content, category, tags, sourceUrl, image, coverImage } = req.body;
    const excerpt = `${content.substring(0, 497).trim()}...`;

  const post = new Post({
      title,
      content,
      excerpt,
      category,
      author: req.userId,
      tags: tags || [],
      sourceUrl,
      image: image || coverImage,
      coverImage: coverImage || image
    });

    await post.save();

    // Update user posts count
    await User.findByIdAndUpdate(req.userId, { $inc: { postsCount: 1 } });
    clearPostsCache();

    // Populate author details
    await post.populate({
      path: 'author',
      select: 'name avatar initials avatarColor isVerified'
    });

    res.status(201).json({
      status: 'success',
      message: 'Post created successfully',
      data: { post: await signFileFields(post, ['image', 'coverImage']) }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to create post')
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
    const isPublicRead = !req.user?.role && !search;
    const cacheKey = `posts:public:${req.originalUrl}`;
    const cached = isPublicRead ? cache.get(cacheKey) : null;
    if (cached) return res.status(200).json(cached);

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
    const pagination = parsePagination({ page, limit }, { defaultLimit: 10 });

    const posts = await Post.find(filter)
      .populate({
        path: 'author',
        select: 'name avatar initials avatarColor isVerified'
      })
      .sort(sort)
      .skip(pagination.skip)
      .limit(pagination.limit);

    const total = await Post.countDocuments(filter);

    const payload = {
      status: 'success',
      data: {
        posts: await signFileList(posts, ['image', 'coverImage']),
        pagination: {
          total,
          page: pagination.page,
          limit: pagination.limit,
          pages: Math.ceil(total / pagination.limit)
        }
      }
    };
    if (isPublicRead) cache.set(cacheKey, payload, 30000);
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to fetch posts')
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
        select: 'name avatar initials avatarColor isVerified'
      })
      .populate({
        path: 'likes',
        select: 'name'
      });

    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    if (!post.published && req.user?.role !== 'admin') {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    // Increment view count and return the updated document so clients can refresh immediately.
    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate({
      path: 'author',
      select: 'name avatar initials avatarColor isVerified'
    }).populate({
      path: 'likes',
      select: 'name'
    });

    res.status(200).json({
      status: 'success',
      data: { post: await signFileFields(updatedPost, ['image', 'coverImage']) }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to fetch post')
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

    const isAdmin = req.user?.role === 'admin';
    const isOwner = post.author.toString() === String(req.userId);

    // Check authorization
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to update this post'
      });
    }

    if (isOwner && !isAdmin && Date.now() - new Date(post.createdAt).getTime() >= POST_EDIT_WINDOW_MS) {
      return res.status(403).json({
        status: 'error',
        message: 'Posts can only be edited within 15 minutes of publishing'
      });
    }

    // Update only allowed fields
    const { title, content, category, tags, sourceUrl, featured, published, image, coverImage } = req.body;
    if (title) post.title = title;
    if (content) {
      post.content = content;
      post.excerpt = content.substring(0, 500).trim() + '...';
    }
    if (category) post.category = category;
    if (tags) post.tags = tags;
    if (sourceUrl !== undefined) post.sourceUrl = sourceUrl || '';
    if (image !== undefined || coverImage !== undefined) {
      post.image = image || coverImage || '';
      post.coverImage = coverImage || image || '';
    }
    if (req.user.role === 'admin' && typeof featured === 'boolean') {
      post.featured = featured;
    }
    if (req.user.role === 'admin' && typeof published === 'boolean') {
      post.published = published;
    }

    await post.save();
    clearPostsCache();
    await post.populate({
      path: 'author',
      select: 'name avatar initials avatarColor isVerified'
    });

    res.status(200).json({
      status: 'success',
      message: 'Post updated successfully',
      data: { post: await signFileFields(post, ['image', 'coverImage']) }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to update post')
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
    clearPostsCache();

    res.status(200).json({
      status: 'success',
      message: 'Post deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to delete post')
    });
  }
};

/**
 * Like/Unlike a post
 * POST /api/posts/:id/like
 */
exports.likePost = async (req, res) => {
  try {
    const existingPost = await Post.findById(req.params.id).select('published');
    if (!existingPost || (!existingPost.published && req.user?.role !== 'admin')) {
      return res.status(404).json({ status: 'error', message: 'Post not found' });
    }
    let post = await Post.findOneAndUpdate(
      { _id: req.params.id, likes: req.userId },
      { $pull: { likes: req.userId }, $inc: { likesCount: -1 } },
      { new: true }
    );
    const userLiked = Boolean(post);
    if (!post) {
      post = await Post.findOneAndUpdate(
        { _id: req.params.id, likes: { $ne: req.userId } },
        { $addToSet: { likes: req.userId }, $inc: { likesCount: 1 } },
        { new: true }
      );
    }
    if (!post) return res.status(404).json({ status: 'error', message: 'Post not found' });

    clearPostsCache();

    res.status(200).json({
      status: 'success',
      message: userLiked ? 'Post unliked' : 'Post liked',
      data: {
        likesCount: Math.max(0, post.likesCount),
        liked: !userLiked
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to like post')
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
        select: 'name avatar initials avatarColor isVerified'
      })
      .sort({ views: -1, likesCount: -1 })
      .limit(10);

    res.status(200).json({
      status: 'success',
      data: { posts: await signFileList(posts, ['image', 'coverImage']) }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to fetch trending posts')
    });
  }
};

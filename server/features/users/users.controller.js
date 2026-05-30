/**
 * Users Controller
 * Handle user profile operations
 * Location: server/features/users/
 */

const User = require('../auth/auth.model');
const Post = require('../posts/posts.model');
const Comment = require('../comments/comments.model');

/**
 * Get user profile
 * GET /api/users/:id
 */
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'name email avatar')
      .populate('following', 'name email avatar');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Get user's recent posts
    const posts = await Post.find({ author: req.params.id, published: true })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      status: 'success',
      data: {
        user: user.getPublicProfile(),
        recentPosts: posts
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch user profile'
    });
  }
};

/**
 * Update user profile
 * PUT /api/users/:id
 */
exports.updateUserProfile = async (req, res) => {
  try {
    // Check authorization
    if (req.params.id !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to update this profile'
      });
    }

    const { name, bio, avatar } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (bio) updateData.bio = bio;
    if (avatar) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: { user: user.getPublicProfile() }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update profile'
    });
  }
};

/**
 * Get all users (for admin)
 * GET /api/users
 */
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, verified, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (verified === 'true') filter.isVerified = true;
    if (verified === 'false') filter.isVerified = false;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: {
        users: users.map(u => ({
          ...u.getPublicProfile(),
          role: u.role,
          status: u.status,
          suspensionReason: u.suspensionReason
        })),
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
      message: error.message || 'Failed to fetch users'
    });
  }
};

/**
 * Admin update user controls
 * PATCH /api/users/:id/admin
 */
exports.updateUserAdmin = async (req, res) => {
  try {
    const allowed = ['role', 'isVerified', 'status', 'suspensionReason'];
    const updateData = {};

    allowed.forEach(field => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updateData[field] = req.body[field];
      }
    });

    if (req.params.id === req.userId && updateData.role && updateData.role !== 'admin') {
      return res.status(400).json({
        status: 'error',
        message: 'You cannot remove your own admin role'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'User updated successfully',
      data: {
        user: {
          ...user.getPublicProfile(),
          role: user.role,
          status: user.status,
          suspensionReason: user.suspensionReason
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update user'
    });
  }
};

/**
 * Admin reset user password
 * POST /api/users/:id/reset-password
 */
exports.resetUserPassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 8 characters'
      });
    }

    const user = await User.findById(req.params.id).select('+password');
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    user.password = password;
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Password reset successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to reset password'
    });
  }
};

/**
 * Admin delete user and their content
 * DELETE /api/users/:id
 */
exports.deleteUserAdmin = async (req, res) => {
  try {
    if (req.params.id === req.userId) {
      return res.status(400).json({
        status: 'error',
        message: 'You cannot delete your own account from this console'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    const posts = await Post.find({ author: req.params.id }).select('_id');
    const postIds = posts.map(post => post._id);

    await Comment.deleteMany({
      $or: [
        { author: req.params.id },
        { post: { $in: postIds } }
      ]
    });
    await Post.deleteMany({ author: req.params.id });
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: 'User and related content deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to delete user'
    });
  }
};

/**
 * Get top contributors
 * GET /api/users/top/contributors
 */
exports.getTopContributors = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ postsCount: -1 })
      .limit(10);

    res.status(200).json({
      status: 'success',
      data: {
        contributors: users.map(u => ({
          ...u.getPublicProfile(),
          postsCount: u.postsCount,
          totalLikes: u.totalLikes
        }))
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch contributors'
    });
  }
};

/**
 * Follow a user
 * POST /api/users/:id/follow
 */
exports.followUser = async (req, res) => {
  try {
    if (req.params.id === req.userId) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot follow yourself'
      });
    }

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.userId);

    if (!userToFollow || !currentUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    const isFollowing = currentUser.following.includes(req.params.id);

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== req.params.id
      );
      userToFollow.followers = userToFollow.followers.filter(
        id => id.toString() !== req.userId
      );
    } else {
      // Follow
      currentUser.following.push(req.params.id);
      userToFollow.followers.push(req.userId);
    }

    await currentUser.save();
    await userToFollow.save();

    res.status(200).json({
      status: 'success',
      message: isFollowing ? 'User unfollowed' : 'User followed',
      data: {
        following: !isFollowing
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to follow user'
    });
  }
};

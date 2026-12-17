/**
 * Users Controller
 * Handle user profile operations
 * Location: server/features/users/
 */

const User = require('../auth/auth.model');
const Post = require('../posts/posts.model');
const Comment = require('../comments/comments.model');
const { parsePagination, escapeRegex } = require('../../middleware/validation');
const { signFileFields, signFileList } = require('../../services/upload');
const { publicErrorMessage } = require('../../utils/errors');

async function publicUserProfile(user) {
  return signFileFields(user.getPublicProfile(), ['avatar']);
}

async function adminUserProfile(user) {
  return signFileFields(user.getPrivateProfile(), ['avatar']);
}

/**
 * Get user profile
 * GET /api/users/:id
 */
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'name avatar initials avatarColor isVerified')
      .populate('following', 'name avatar initials avatarColor isVerified');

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
        user: await publicUserProfile(user),
        recentPosts: await signFileList(posts, ['image', 'coverImage'])
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to fetch user profile')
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

    if (typeof name === 'string') {
      const normalizedName = name.trim();
      if (!normalizedName) {
        return res.status(400).json({
          status: 'error',
          message: 'Display name cannot be empty'
        });
      }
      updateData.name = normalizedName;
      updateData.initials = normalizedName.split(/\s+/).map(word => word[0]).join('').toUpperCase().slice(0, 2);
    }
    if (typeof bio === 'string') updateData.bio = bio.trim().slice(0, 250);
    if (typeof avatar === 'string') {
      const normalizedAvatar = avatar.trim();
      if (normalizedAvatar && !/^https?:\/\//i.test(normalizedAvatar) && !/^\/uploads\//i.test(normalizedAvatar) && !/^[a-z0-9/_-]+\.[a-z0-9]{2,8}$/i.test(normalizedAvatar)) {
        return res.status(400).json({ status: 'error', message: 'Invalid avatar reference' });
      }
      updateData.avatar = normalizedAvatar;
    }

    if (!Object.keys(updateData).length) {
      return res.status(400).json({
        status: 'error',
        message: 'No profile changes were provided'
      });
    }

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
      data: { user: await publicUserProfile(user) }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to update profile')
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
    const pagination = parsePagination({ page, limit });

    let filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (verified === 'true') filter.isVerified = true;
    if (verified === 'false') filter.isVerified = false;
    if (search) {
      filter.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { email: { $regex: escapeRegex(search), $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .skip(pagination.skip)
      .limit(pagination.limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    const userProfiles = await Promise.all(users.map(async user => ({
      ...await adminUserProfile(user),
      role: user.role,
      status: user.status,
      suspensionReason: user.suspensionReason
    })));

    res.status(200).json({
      status: 'success',
      data: {
        users: userProfiles,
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
      message: publicErrorMessage(error, 'Failed to fetch users')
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
          ...await adminUserProfile(user),
          role: user.role,
          status: user.status,
          suspensionReason: user.suspensionReason
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to update user')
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
    if (!password || password.length < 8 || !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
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
      message: publicErrorMessage(error, 'Failed to reset password')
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
      message: publicErrorMessage(error, 'Failed to delete user')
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

    const contributors = await Promise.all(users.map(async user => ({
      ...await publicUserProfile(user),
      postsCount: user.postsCount,
      totalLikes: user.totalLikes
    })));

    res.status(200).json({
      status: 'success',
      data: {
        contributors
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: publicErrorMessage(error, 'Failed to fetch contributors')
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

    const isFollowing = currentUser.following.some(id => id.toString() === String(req.params.id));
    const currentUserUpdate = isFollowing
      ? { $pull: { following: userToFollow._id } }
      : { $addToSet: { following: userToFollow._id } };
    const targetUserUpdate = isFollowing
      ? { $pull: { followers: currentUser._id } }
      : { $addToSet: { followers: currentUser._id } };

    await Promise.all([
      User.findByIdAndUpdate(currentUser._id, currentUserUpdate),
      User.findByIdAndUpdate(userToFollow._id, targetUserUpdate)
    ]);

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
      message: publicErrorMessage(error, 'Failed to follow user')
    });
  }
};

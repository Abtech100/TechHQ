const User = require('../auth/auth.model');
const Post = require('../posts/posts.model');
const Comment = require('../comments/comments.model');
const Scholarship = require('../../models/Scholarship');
const Hackathon = require('../../models/Hackathon');
const { publicErrorMessage } = require('../../utils/errors');

const pct = (part, total) => {
  if (!total) return 0;
  return Math.round((Number(part || 0) / Number(total || 0)) * 1000) / 10;
};

const sumField = async (Model, field, filter = {}) => {
  const result = await Model.aggregate([
    { $match: filter },
    { $group: { _id: null, total: { $sum: `$${field}` } } }
  ]);
  return result[0]?.total || 0;
};

/**
 * Get unified dashboard analytics
 * GET /api/admin/stats
 */
exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    // Helper for % change
    const getChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    // Get current totals
    const totalUsers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const totalComments = await Comment.countDocuments();
    
    // Aggregated views
    const viewResult = await Post.aggregate([{ $group: { _id: null, total: { $sum: "$views" } } }]);
    const totalViews = viewResult[0]?.total || 0;

    // Get weekly counts for change calculation
    const usersThisWeek = await User.countDocuments({ createdAt: { $gte: lastWeek } });
    const usersLastWeek = await User.countDocuments({ createdAt: { $gte: twoWeeksAgo, $lt: lastWeek } });
    
    const postsThisWeek = await Post.countDocuments({ createdAt: { $gte: lastWeek } });
    const postsLastWeek = await Post.countDocuments({ createdAt: { $gte: twoWeeksAgo, $lt: lastWeek } });

    // Signup velocity
    const today = new Date(now.setHours(0, 0, 0, 0));
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const newToday = await User.countDocuments({ createdAt: { $gte: today } });
    const newThisWeek = usersThisWeek;
    const newThisMonth = await User.countDocuments({ createdAt: { $gte: thisMonth } });

    // Category distribution
    const categories = ['news', 'scholarship', 'hackathon', 'learning', 'community'];
    const distribution = await Promise.all(categories.map(async cat => {
      const count = await Post.countDocuments({ category: cat });
      return { category: cat, count };
    }));

    // Real-time active (last 10 mins)
    const fiveMinsAgo = new Date(Date.now() - 10 * 60 * 1000);
    const activeUsers = await User.countDocuments({ lastActive: { $gte: fiveMinsAgo } });

    res.status(200).json({
      status: 'success',
      data: {
        metrics: {
          users: { total: totalUsers, change: getChange(usersThisWeek, usersLastWeek) },
          posts: { total: totalPosts, change: getChange(postsThisWeek, postsLastWeek) },
          comments: { total: totalComments },
          views: { total: totalViews },
          activeNow: activeUsers
        },
        signupVelocity: {
          today: newToday,
          week: newThisWeek,
          month: newThisMonth
        },
        categoryDistribution: distribution,
        topPosts: await Post.find().sort({ views: -1 }).limit(5).select('title views category')
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Admin request failed') });
  }
};

/**
 * Get traffic, clicks, content performance, and conversion analytics
 * GET /api/admin/analytics
 */
exports.getAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      newUsers7d,
      totalPosts,
      posts7d,
      totalComments,
      comments7d,
      totalViews,
      postLikes,
      scholarshipClicks,
      hackathonClicks,
      scholarships,
      hackathons,
      topPosts,
      topScholarships,
      topHackathons,
      categoryPerformance
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: last7Days } }),
      Post.countDocuments(),
      Post.countDocuments({ createdAt: { $gte: last7Days } }),
      Comment.countDocuments(),
      Comment.countDocuments({ createdAt: { $gte: last7Days } }),
      sumField(Post, 'views'),
      sumField(Post, 'likesCount'),
      sumField(Scholarship, 'clicks'),
      sumField(Hackathon, 'clicks'),
      Scholarship.countDocuments(),
      Hackathon.countDocuments(),
      Post.find().sort({ views: -1, likesCount: -1, commentsCount: -1 }).limit(8).select('title category views likesCount commentsCount createdAt').lean(),
      Scholarship.find().sort({ clicks: -1 }).limit(6).select('title org clicks amount status deadline').lean(),
      Hackathon.find().sort({ clicks: -1 }).limit(6).select('title org clicks prize status deadline').lean(),
      Post.aggregate([
        {
          $group: {
            _id: '$category',
            posts: { $sum: 1 },
            views: { $sum: '$views' },
            likes: { $sum: '$likesCount' },
            comments: { $sum: '$commentsCount' }
          }
        },
        { $sort: { views: -1 } }
      ])
    ]);

    const outboundClicks = scholarshipClicks + hackathonClicks;
    const engagementActions = postLikes + totalComments;

    res.status(200).json({
      status: 'success',
      data: {
        traffic: {
          totalViews,
          totalUsers,
          newUsers7d,
          posts7d,
          comments7d,
          averageViewsPerPost: totalPosts ? Math.round(totalViews / totalPosts) : 0
        },
        clicks: {
          outboundClicks,
          scholarshipClicks,
          hackathonClicks,
          averageClicksPerListing: scholarships + hackathons ? Math.round(outboundClicks / (scholarships + hackathons)) : 0
        },
        contentPerformance: {
          totalPosts,
          totalComments,
          postLikes,
          engagementActions,
          engagementRate: pct(engagementActions, totalViews),
          topPosts,
          categoryPerformance
        },
        conversions: {
          outboundClickRate: pct(outboundClicks, totalViews),
          scholarshipClickRate: pct(scholarshipClicks, totalViews),
          hackathonClickRate: pct(hackathonClicks, totalViews),
          listingInventory: scholarships + hackathons,
          activeScholarships: await Scholarship.countDocuments({ status: { $in: ['open', 'closing'] } }),
          activeHackathons: await Hackathon.countDocuments({ status: { $in: ['open', 'ongoing', 'upcoming'] } })
        },
        topListings: {
          scholarships: topScholarships,
          hackathons: topHackathons
        },
        generatedAt: now
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Admin request failed') });
  }
};

/**
 * Tag Management Statistics
 * GET /api/admin/tags
 */
exports.getTagStats = async (req, res) => {
  try {
    const stats = await Post.aggregate([
      { $unwind: "$tags" },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    res.status(200).json({ status: 'success', data: { tags: stats } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Admin request failed') });
  }
};

/**
 * Rename a tag across all posts
 * PATCH /api/admin/tags/rename
 */
exports.renameTag = async (req, res) => {
  try {
    const { oldTag, newTag } = req.body;
    if (!oldTag || !newTag) return res.status(400).json({ status: 'error', message: 'Both tags required' });

    const result = await Post.updateMany(
      { tags: oldTag },
      { $set: { "tags.$": newTag } }
    );

    res.status(200).json({
      status: 'success',
      message: `Renamed tag in ${result.modifiedCount} posts`
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Admin request failed') });
  }
};

/**
 * Merge two tags
 * PATCH /api/admin/tags/merge
 */
exports.mergeTags = async (req, res) => {
  try {
    const { sourceTag, targetTag } = req.body;
    if (!sourceTag || !targetTag) return res.status(400).json({ status: 'error', message: 'Both source and target tags required' });

    // Add targetTag to all posts that have sourceTag
    await Post.updateMany(
      { tags: sourceTag },
      { $addToSet: { tags: targetTag } }
    );

    // Remove sourceTag from those same posts
    const result = await Post.updateMany(
      { tags: sourceTag },
      { $pull: { tags: sourceTag } }
    );

    res.status(200).json({
      status: 'success',
      message: `Merged ${sourceTag} into ${targetTag} across ${result.modifiedCount} posts`
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Admin request failed') });
  }
};

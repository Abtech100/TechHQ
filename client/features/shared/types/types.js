/**
 * Shared Frontend Types/Interfaces Documentation
 * Location: client/features/shared/types/
 */

/**
 * User Type Definition
 * @typedef {Object} User
 * @property {string} _id - User ID
 * @property {string} name - User's full name
 * @property {string} email - User's email
 * @property {string} bio - User's biography
 * @property {string} avatar - Avatar image URL
 * @property {string} initials - User initials (2 chars)
 * @property {string} avatarColor - Avatar background color
 * @property {boolean} isVerified - Whether user is verified
 * @property {number} postsCount - Number of posts
 * @property {number} followersCount - Number of followers
 * @property {number} followingCount - Number of following
 * @property {Date} createdAt - Account creation date
 */

/**
 * Post Type Definition
 * @typedef {Object} Post
 * @property {string} _id - Post ID
 * @property {string} title - Post title
 * @property {string} content - Post content
 * @property {string} excerpt - Post excerpt
 * @property {string} category - Post category (news|scholarship|hackathon|learning|community)
 * @property {Object} author - Post author (User object)
 * @property {boolean} featured - Whether post is featured
 * @property {string[]} tags - Post tags
 * @property {string} sourceUrl - Source URL
 * @property {number} likesCount - Number of likes
 * @property {number} views - Number of views
 * @property {number} commentsCount - Number of comments
 * @property {boolean} published - Whether post is published
 * @property {Date} createdAt - Creation date
 * @property {Date} updatedAt - Last update date
 */

/**
 * Comment Type Definition
 * @typedef {Object} Comment
 * @property {string} _id - Comment ID
 * @property {string} content - Comment content
 * @property {string} post - Post ID
 * @property {Object} author - Comment author (User object)
 * @property {string} parent Comment - Parent comment ID (null if top-level)
 * @property {Object[]} replies - Nested replies
 * @property {number} likesCount - Number of likes
 * @property {boolean} approved - Whether comment is approved
 * @property {Date} createdAt - Creation date
 */

/**
 * API Response Type Definition
 * @typedef {Object} ApiResponse
 * @property {string} status - Response status (success|error)
 * @property {string} message - Response message
 * @property {any} data - Response data
 */

/**
 * Pagination Type Definition
 * @typedef {Object} Pagination
 * @property {number} total - Total items count
 * @property {number} page - Current page
 * @property {number} limit - Items per page
 * @property {number} pages - Total pages
 */

module.exports = {
  USER_TYPE: 'See JSDoc above',
  POST_TYPE: 'See JSDoc above',
  COMMENT_TYPE: 'See JSDoc above',
  API_RESPONSE_TYPE: 'See JSDoc above',
  PAGINATION_TYPE: 'See JSDoc above'
};

/**
 * Shared Constants
 * Used across both frontend and backend for consistency
 */

// Post categories
const POST_CATEGORIES = {
  NEWS: 'news',
  SCHOLARSHIP: 'scholarship',
  HACKATHON: 'hackathon',
  LEARNING: 'learning',
  COMMUNITY: 'community'
};

const CATEGORY_LABELS = {
  news: 'News',
  scholarship: 'Scholarships',
  hackathon: 'Hackathons',
  learning: 'Learning',
  community: 'Community'
};

// User roles
const USER_ROLES = {
  USER: 'user',
  MODERATOR: 'moderator',
  ADMIN: 'admin'
};

// Sort options
const SORT_OPTIONS = {
  LATEST: 'latest',
  POPULAR: 'popular',
  TRENDING: 'trending'
};

// Validation rules
const VALIDATION_RULES = {
  PASSWORD_MIN_LENGTH: 8,
  NAME_MAX_LENGTH: 50,
  EMAIL_REGEX: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
  TITLE_MIN_LENGTH: 5,
  TITLE_MAX_LENGTH: 200,
  CONTENT_MIN_LENGTH: 10,
  CONTENT_MAX_LENGTH: 5000,
  EXCERPT_MAX_LENGTH: 500,
  COMMENT_MIN_LENGTH: 1,
  COMMENT_MAX_LENGTH: 1000,
  BIO_MAX_LENGTH: 250
};

// Pagination defaults
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  COMMENTS_LIMIT: 20
};

// Rate limiting
const RATE_LIMITS = {
  GLOBAL_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  GLOBAL_MAX_REQUESTS: 100,
  AUTH_WINDOW_MS: 15 * 60 * 1000,
  AUTH_MAX_REQUESTS: 5
};

// Token expiry
const TOKEN_EXPIRY = '30d';

// Avatar colors for new users
const AVATAR_COLORS = [
  '#00e5ff',
  '#00ff88',
  '#a78bfa',
  '#f59e0b',
  '#ff2d78'
];

// HTTP status codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500
};

// Error messages
const ERROR_MESSAGES = {
  NO_TOKEN: 'No authentication token provided',
  TOKEN_EXPIRED: 'Token has expired',
  INVALID_TOKEN: 'Invalid authentication token',
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_EXISTS: 'User with this email already exists',
  USER_NOT_FOUND: 'User not found',
  POST_NOT_FOUND: 'Post not found',
  COMMENT_NOT_FOUND: 'Comment not found',
  UNAUTHORIZED_ACTION: 'Not authorized to perform this action',
  INVALID_INPUT: 'Invalid input provided',
  CANNOT_FOLLOW_SELF: 'Cannot follow yourself'
};

module.exports = {
  POST_CATEGORIES,
  CATEGORY_LABELS,
  USER_ROLES,
  SORT_OPTIONS,
  VALIDATION_RULES,
  PAGINATION,
  RATE_LIMITS,
  TOKEN_EXPIRY,
  AVATAR_COLORS,
  HTTP_STATUS,
  ERROR_MESSAGES
};

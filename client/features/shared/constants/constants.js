/**
 * Shared Frontend Constants
 * Location: client/features/shared/constants/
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

// Sort options
const SORT_OPTIONS = {
  LATEST: 'latest',
  POPULAR: 'popular',
  TRENDING: 'trending'
};

// UI Messages
const UI_MESSAGES = {
  // Success messages
  LOGIN_SUCCESS: 'Login successful!',
  REGISTER_SUCCESS: 'Registration successful!',
  POST_CREATED: 'Post created successfully!',
  POST_UPDATED: 'Post updated successfully!',
  POST_DELETED: 'Post deleted successfully!',
  COMMENT_CREATED: 'Comment posted successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  
  // Error messages
  NETWORK_ERROR: 'Network error. Please try again.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  EMAIL_EXISTS: 'This email is already registered.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  
  // Loading messages
  LOADING: 'Loading...',
  SAVING: 'Saving...'
};

// Local Storage Keys
const STORAGE_KEYS = {
  TOKEN: 'techHQ_token',
  USER: 'techHQ_user',
  THEME: 'techHQ_theme',
  PREFERENCES: 'techHQ_preferences'
};

// Pagination
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100
};

// Request timeout
const REQUEST_TIMEOUT = 30000; // ms

// Toast notification durations
const TOAST_DURATION = {
  SHORT: 3000,
  NORMAL: 4000,
  LONG: 5000
};

module.exports = {
  POST_CATEGORIES,
  CATEGORY_LABELS,
  SORT_OPTIONS,
  UI_MESSAGES,
  STORAGE_KEYS,
  PAGINATION,
  REQUEST_TIMEOUT,
  TOAST_DURATION
};

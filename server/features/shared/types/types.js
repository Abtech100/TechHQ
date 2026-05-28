/**
 * Shared Type Definitions
 * Common interfaces and types used across backend and frontend
 * 
 * Note: JavaScript doesn't have native types, so these serve as documentation
 * For TypeScript, these would be interfaces
 */

// User type definition
const USER_TYPE = {
  _id: 'string (MongoDB ObjectId)',
  name: 'string',
  email: 'string',
  password: 'string (hashed)',
  role: 'enum: user | moderator | admin',
  bio: 'string',
  avatar: 'string (URL)',
  initials: 'string (2 chars)',
  avatarColor: 'string (hex color)',
  isVerified: 'boolean',
  followers: 'string[] (User IDs)',
  following: 'string[] (User IDs)',
  postsCount: 'number',
  totalLikes: 'number',
  createdAt: 'Date',
  updatedAt: 'Date'
};

// Post type definition
const POST_TYPE = {
  _id: 'string (MongoDB ObjectId)',
  title: 'string',
  content: 'string',
  excerpt: 'string',
  category: 'enum: news | scholarship | hackathon | learning | community',
  author: 'string (User ID)',
  featured: 'boolean',
  tags: 'string[]',
  sourceUrl: 'string (URL)',
  likes: 'string[] (User IDs)',
  likesCount: 'number',
  views: 'number',
  commentsCount: 'number',
  published: 'boolean',
  createdAt: 'Date',
  updatedAt: 'Date'
};

// Comment type definition
const COMMENT_TYPE = {
  _id: 'string (MongoDB ObjectId)',
  content: 'string',
  post: 'string (Post ID)',
  author: 'string (User ID)',
  parentComment: 'string (Comment ID) | null',
  likes: 'string[] (User IDs)',
  likesCount: 'number',
  approved: 'boolean',
  createdAt: 'Date',
  updatedAt: 'Date'
};

// API Response type
const API_RESPONSE_TYPE = {
  status: 'enum: success | error',
  message: 'string',
  data: 'any'
};

// Auth token payload
const TOKEN_PAYLOAD_TYPE = {
  id: 'string (User ID)',
  role: 'enum: user | moderator | admin',
  iat: 'number (issued at)',
  exp: 'number (expiration)'
};

module.exports = {
  USER_TYPE,
  POST_TYPE,
  COMMENT_TYPE,
  API_RESPONSE_TYPE,
  TOKEN_PAYLOAD_TYPE
};

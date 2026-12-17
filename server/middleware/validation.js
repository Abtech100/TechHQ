/**
 * Input Validation Middleware
 * Validate and sanitize user inputs
 */

const { body, param, validationResult } = require('express-validator');

const MAX_PAGE_SIZE = 100;

exports.parsePagination = (query, { defaultLimit = 20, maxLimit = MAX_PAGE_SIZE } = {}) => {
  const page = Number.parseInt(query.page, 10);
  const limit = Number.parseInt(query.limit, 10);
  const normalizedPage = Number.isInteger(page) && page > 0 ? page : 1;
  const normalizedLimit = Number.isInteger(limit) && limit > 0
    ? Math.min(limit, maxLimit)
    : defaultLimit;
  return { page: normalizedPage, limit: normalizedLimit, skip: (normalizedPage - 1) * normalizedLimit };
};

exports.escapeRegex = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
exports.isObjectId = value => /^[a-f\d]{24}$/i.test(String(value || ''));

const mediaReference = value => {
  if (!value) return true;
  return /^https?:\/\//i.test(value)
    || /^\/uploads\//i.test(value)
    || /^[a-z0-9/_-]+\.[a-z0-9]{2,8}$/i.test(value);
};

// Validation error handler
exports.handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg
      }))
    });
  }
  next();
};

// Validation rules
exports.validateRegister = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name can only contain letters and spaces'),
  
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Invalid email address'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and numbers')
];

exports.validateLogin = [
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Invalid email address'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

exports.validateAdminLogin = [
  ...exports.validateLogin,
  body('mfaCode')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('MFA code must be 6 digits')
];

exports.validatePost = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  
  body('content')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Content must be between 10 and 5000 characters'),
  
  body('category')
    .isIn(['news', 'scholarship', 'hackathon', 'learning', 'community'])
    .withMessage('Invalid category'),
  
  body('tags.*')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters'),
  
  body('sourceUrl')
    .optional({ checkFalsy: true })
    .trim()
    .isURL()
    .withMessage('Invalid URL format')
  ,
  body('image').optional({ checkFalsy: true }).custom(mediaReference).withMessage('Invalid image reference'),
  body('coverImage').optional({ checkFalsy: true }).custom(mediaReference).withMessage('Invalid cover image reference')
];

exports.validateComment = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters'),
  
  body('post')
    .notEmpty()
    .isMongoId()
    .withMessage('Post ID must be valid'),
  
  body('parentComment')
    .optional()
    .isMongoId()
    .withMessage('Parent comment ID must be valid')
];

exports.validateIdParam = (field = 'id') => [
  param(field).isMongoId().withMessage(`${field} must be valid`)
];

exports.validateForgotPassword = [
  body('email').trim().normalizeEmail().isEmail().withMessage('Invalid email address')
];

exports.validateResetPassword = [
  body('token').trim().isLength({ min: 32, max: 128 }).withMessage('Invalid reset token'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and numbers')
];

exports.validateChangePassword = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and numbers')
];

exports.validatePasswordOnly = [
  body('password')
    .isLength({ min: 8, max: 128 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and numbers')
];

exports.validateReport = [
  body('type').isIn(['post', 'comment', 'user']).withMessage('Invalid report type'),
  body('contentId').isMongoId().withMessage('Content ID must be valid'),
  body('reason').trim().isLength({ min: 5, max: 500 }).withMessage('Reason must be between 5 and 500 characters'),
  body('offender').optional({ checkFalsy: true }).isMongoId().withMessage('Offender ID must be valid'),
  body('title').optional({ checkFalsy: true }).trim().isLength({ max: 200 }).withMessage('Title is too long')
];

exports.validateReportUpdate = [
  body('status').optional().isIn(['open', 'dismissed', 'actioned']).withMessage('Invalid report status'),
  body('adminNote').optional().trim().isLength({ max: 2000 }).withMessage('Admin note is too long'),
  body('responseToReporter').optional().trim().isLength({ max: 2000 }).withMessage('Response is too long')
];

exports.validateAnnouncement = [
  body('title').trim().isLength({ min: 3, max: 160 }).withMessage('Announcement title must be between 3 and 160 characters'),
  body('body').trim().isLength({ min: 3, max: 5000 }).withMessage('Announcement body is too long'),
  body('status').optional().isIn(['draft', 'scheduled', 'published', 'archived']).withMessage('Invalid announcement status'),
  body('targetSegment').optional().isIn(['all', 'scholarship_subscribers', 'hackathon_followers', 'moderators']).withMessage('Invalid target segment'),
  body('schedule').optional({ checkFalsy: true }).isISO8601().withMessage('Invalid schedule')
];

exports.validateContact = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').trim().normalizeEmail().isEmail().withMessage('Invalid email address'),
  body('requestType').isIn(['editorial', 'scholarship', 'hackathon', 'partnership', 'support', 'feedback']).withMessage('Invalid request type'),
  body('organization').optional({ checkFalsy: true }).trim().isLength({ max: 160 }).withMessage('Organization is too long'),
  body('subject').trim().isLength({ min: 6, max: 200 }).withMessage('Subject must be between 6 and 200 characters'),
  body('message').trim().isLength({ min: 20, max: 5000 }).withMessage('Message must be between 20 and 5000 characters'),
  body('consent').isBoolean().withMessage('Consent is required').toBoolean()
];

exports.validateContactUpdate = [
  body('status').isIn(['open', 'in_progress', 'resolved', 'spam']).withMessage('Invalid contact status')
];

exports.validateSearch = [
  body('q')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters')
];

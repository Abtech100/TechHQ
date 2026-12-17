const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be configured in production');
}
const config = require('./services/config.js');
const uploadRoutes = require('./services/upload.js');

const isProduction = process.env.NODE_ENV === 'production';
if (isProduction) {
  const required = ['JWT_SECRET', 'MONGODB_URI', 'CLIENT_URL', 'ALLOWED_ORIGINS'];
  const missing = required.filter(key => !process.env[key]?.trim());
  if (missing.length) {
    throw new Error(`Missing required production configuration: ${missing.join(', ')}`);
  }
}

// routes
const authRoutes = require('./features/auth/auth.routes');
const postRoutes = require('./features/posts/posts.routes');
const userRoutes = require('./features/users/users.routes');
const commentRoutes = require('./features/comments/comments.routes');
const scholarshipRoutes = require('./features/scholarships/scholarships.routes');
const hackathonRoutes = require('./features/hackathons/hackathons.routes');
const reportRoutes = require('./features/reports/reports.routes');
const announcementRoutes = require('./features/announcements/announcements.routes');
const settingRoutes = require('./features/settings/settings.routes');
const adminRoutes = require('./features/admin/admin.routes');
const learningRoutes = require('./features/Learning/learning.routes');  
const contactRoutes = require('./features/contact/contact.routes');

// Initialize app
const app = express();
app.set('trust proxy', isProduction ? 1 : false);
app.disable('x-powered-by');
app.locals.databaseReady = false;

// ===== SECURITY MIDDLEWARE =====
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  hsts: isProduction ? undefined : false
}));
app.use(compression()); // Gzip compression
app.use(morgan(isProduction ? 'combined' : 'dev'));

// ===== RATE LIMITING =====
const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  skip: req => req.method === 'OPTIONS',
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many requests from this IP, please try again later.' }
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Stricter limit for auth endpoints
  skipSuccessfulRequests: true,
  skip: req => req.method === 'OPTIONS',
  standardHeaders: true,
  legacyHeaders: false
});
const actionLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: req => req.method === 'OPTIONS'
});
const uploadLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: req => req.method === 'OPTIONS',
  message: { status: 'error', message: 'Too many uploads from this IP, please try again later.' }
});

// ===== BODY PARSING =====
app.use(express.json({ limit: '10kb', strict: true }));
app.use(express.urlencoded({ limit: '10kb', extended: false, parameterLimit: 50 }));
app.use(express.static('public'));
app.use('/uploads/images', express.static(path.resolve(process.cwd(), config.upload.dir, 'images')));
app.use('/uploads/images', express.static(path.resolve(__dirname, config.upload.dir, 'images')));
app.use('/uploads/hackathons', express.static(path.resolve(process.cwd(), config.upload.dir, 'hackathons')));
app.use('/uploads/hackathons', express.static(path.resolve(__dirname, config.upload.dir, 'hackathons')));

// ===== CORS CONFIGURATION =====
const localOrigins = [
  'http://localhost:3000',
  'http://localhost:5000',
  'http://localhost:5500',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5000',
  'http://127.0.0.1:5500',
];
const configuredOrigins = [...config.allowedOrigins, config.clientUrl].filter(Boolean);
const allowedOrigins = Array.from(new Set(isProduction
  ? configuredOrigins
  : [...configuredOrigins, ...localOrigins].filter(Boolean)));
const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const error = new Error('Origin is not allowed by CORS policy');
    error.status = 403;
    return callback(error);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
};

// Remove any manual header-setting middleware / duplicate cors() calls and use a single configured CORS middleware:
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/admin/login', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/', limiter);
app.use('/api/upload', uploadLimiter);
app.use('/api/file', uploadLimiter);
app.use('/api/hackathons/upload', uploadLimiter);
app.use('/api/comments', actionLimiter);
app.use('/api/reports', actionLimiter);
app.use('/api/contact', actionLimiter);

// ===== DATABASE CONNECTION =====

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoUri, {
      retryWrites: true,
      w: 'majority',
      serverSelectionTimeoutMS: isProduction ? 10000 : 5000
    });
    app.locals.databaseReady = true;
    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`✗ Database connection failed: ${error.message}`);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  connectDB();
}


// ===== API ROUTES =====
app.use('/api', uploadRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/scholarships', scholarshipRoutes);
app.use('/api/hackathons', hackathonRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/learning', learningRoutes); 
app.use('/api/contact', contactRoutes);

// ===== HEALTH CHECK =====
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    ...(isProduction ? {} : { environment: process.env.NODE_ENV || 'development' })
  });
});

app.get('/api/health/ready', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    status: ready ? 'ready' : 'not_ready',
    database: ready ? 'connected' : 'disconnected'
  });
});

// ===== ERROR HANDLING =====
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal Server Error'
    : err.message || 'Internal Server Error';
  
  console.error(`Error: ${status} - ${message}`, err);
  
  res.status(status).json({
    status: 'error',
    statusCode: status,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ===== 404 HANDLER =====
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    statusCode: 404,
    message: 'API endpoint not found'
  });
});

// ===== SERVER STARTUP =====
let server;
const PORT = process.env.PORT || 5000;
if (require.main === module) {
  server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`
 TECH HQ SERVER RUNNING
   Environment: ${process.env.NODE_ENV || 'development'}       
     Port: ${PORT}  API: http://localhost:${PORT}/api     
  `);
  });
}

// ===== GRACEFUL SHUTDOWN =====
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  if (!server) return process.exit(0);
  server.close(() => {
    console.log('Server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

module.exports = app;

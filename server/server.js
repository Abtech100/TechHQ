const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
const config = require('./services/config.js');
const uploadRoutes = require('./services/upload.js');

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

// Initialize app
const app = express();

// ===== SECURITY MIDDLEWARE =====
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
})); // Secure HTTP headers
app.use(compression()); // Gzip compression
app.use(morgan('combined')); // Request logging

// ===== RATE LIMITING =====
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  skip: req => req.method === 'OPTIONS',
  message: 'Too many requests from this IP, please try again later.'
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Stricter limit for auth endpoints
  skipSuccessfulRequests: true,
  skip: req => req.method === 'OPTIONS'
});

// ===== BODY PARSING =====
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static(path.resolve(process.cwd(), config.upload.dir)));
app.use('/uploads', express.static(path.resolve(__dirname, config.upload.dir)));

// ===== CORS CONFIGURATION =====
const defaultAllowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5000',
  'http://localhost:5500',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5000',
  'http://127.0.0.1:5500',
  process.env.CLIENT_URL
].filter(Boolean);
const allowedOrigins = Array.from(new Set([...(config.allowedOrigins || []), ...defaultAllowedOrigins]));
const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked origin: ${origin}`));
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
app.use('/api/', limiter);

// ===== DATABASE CONNECTION =====

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/techhq', {
      retryWrites: true,
      w: 'majority'
    });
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

// ===== HEALTH CHECK =====
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ===== ERROR HANDLING =====
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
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
  server = app.listen(PORT, () => {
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

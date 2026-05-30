/**
 * TechHQ Server - Main Entry Point
 * Production-ready Express.js API server with security, performance, and scalability in mind.
 * */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const dns = require('node:dns/promises');
dns.setServers([
  '1.1.1.1',
  '8.8.8.8',
]) 
require('dotenv').config();


// Import routes
const authRoutes = require('./features/auth/auth.routes');
const postRoutes = require('./features/posts/posts.routes');
const userRoutes = require('./features/users/users.routes');
const commentRoutes = require('./features/comments/comments.routes');
const scholarshipRoutes = require('./features/scholarships/scholarships.routes');
const hackathonRoutes = require('./features/hackathons/hackathons.routes');
const reportRoutes = require('./features/reports/reports.routes');
const announcementRoutes = require('./features/announcements/announcements.routes');
const settingRoutes = require('./features/settings/settings.routes');

// Initialize app
const app = express();

// ===== SECURITY MIDDLEWARE =====
app.use(helmet()); // Secure HTTP headers
app.use(compression()); // Gzip compression
app.use(morgan('combined')); // Request logging

// ===== RATE LIMITING =====
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Stricter limit for auth endpoints
  skipSuccessfulRequests: true
});

app.use('/api/', limiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ===== BODY PARSING =====
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// ===== CORS CONFIGURATION =====
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  next();
});

const corsOptions = {
  origin: [
    'http://localhost:3000',
    'http://localhost:5000',
    'http://127.0.0.1:3000',
    process.env.CLIENT_URL || 'http://localhost:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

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

connectDB();


// ===== API ROUTES =====
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/scholarships', scholarshipRoutes);
app.use('/api/hackathons', hackathonRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/settings', settingRoutes);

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
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`
 TECH HQ SERVER RUNNING
   Environment: ${process.env.NODE_ENV || 'development'}       
     Port: ${PORT}  API: http://localhost:${PORT}/api     
  `);
});

// ===== GRACEFUL SHUTDOWN =====
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

module.exports = app;

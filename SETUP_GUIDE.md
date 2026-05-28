# TechHQ Platform - Full Stack Setup Guide

## 📋 Overview

TechHQ is a production-ready full-stack technical news and learning platform serving Africa's tech community. This guide walks you through setting up both the backend and frontend.

## 🏗️ Architecture

```
Tech HQ (Root Directory)
├── server/                 # Node.js/Express API
│   ├── controllers/        # Business logic
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth, validation, etc
│   ├── server.js           # Main entry point
│   ├── package.json        # Dependencies
│   └── .env.example        # Environment template
│
└── client/                 # Frontend (HTML/CSS/JS)
    ├── index.html          # Main page
    ├── css/                # Stylesheets
    │   ├── styles.css      # Main styles
    │   └── responsive.css  # Mobile responsive
    └── js/                 # JavaScript modules
        ├── api.js          # API service layer
        ├── state.js        # State management
        ├── ui.js           # UI utilities
        ├── particles.js    # Canvas animations
        └── app.js          # Main app logic
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm 9+
- MongoDB (local or Atlas cloud)
- Git
- A modern web browser

### 1. Backend Setup

#### Step 1: Install Dependencies
```bash
cd server
npm install
```

#### Step 2: Configure Environment
```bash
# Copy example to .env
cp .env.example .env

# Edit .env with your configuration
# Key variables to set:
# - MONGODB_URI: Your MongoDB connection string
# - JWT_SECRET: A random secret key for token signing
# - NODE_ENV: 'development' or 'production'
# - PORT: Server port (default: 5000)
```

#### Step 3: Start MongoDB
```bash
# If using local MongoDB
mongod

# If using MongoDB Atlas, update MONGODB_URI in .env
```

#### Step 4: Run the Server
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

**Expected Output:**
```
╔════════════════════════════════════════╗
║         TECH HQ SERVER RUNNING         ║
║           Environment: development     ║
║           Port: 5000                   ║
║   API: http://localhost:5000/api       ║
╚════════════════════════════════════════╝
```

#### Step 5: Test the API
```bash
# Check health endpoint
curl http://localhost:5000/api/health

# Create a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### 2. Frontend Setup

#### Step 1: Configure API URL
Edit `client/js/api.js` and update the baseURL if needed:
```javascript
const api = new ApiService('http://localhost:5000/api');
```

#### Step 2: Serve Frontend
```bash
# Option 1: Using Python (if installed)
cd client
python -m http.server 3000

# Option 2: Using Node.js http-server
npm install -g http-server
cd client
http-server -p 3000

# Option 3: Using VS Code Live Server extension
# Right-click on index.html and select "Open with Live Server"
```

#### Step 3: Access the Platform
Open your browser and navigate to:
```
http://localhost:3000
```

## 🔐 Key Features & Usage

### User Authentication
Users can register and login to create posts:

```javascript
// Register
await api.register('John Doe', 'john@example.com', 'SecurePass123');

// Login
await api.login('john@example.com', 'password');

// Token is automatically stored in localStorage
```

### Creating Posts
```javascript
const postData = {
  title: 'Breaking: New AI Model Released',
  content: 'Full content here...',
  category: 'news', // news, scholarship, hackathon, learning, community
  tags: ['#AI', '#OpenAI', '#Technology'],
  sourceUrl: 'https://example.com'
};

await api.createPost(postData);
```

### Filtering & Search
```javascript
// Get posts by category
await api.getPosts('scholarship', 'latest', 1, 10);

// Search posts
await api.searchPosts('AI development');

// Get trending posts
await api.getTrendingPosts();
```

### Interacting with Posts
```javascript
// Like a post
await api.likePost(postId);

// Comment on a post
await api.createComment({
  content: 'Great post!',
  post: postId
});

// Like a comment
await api.likeComment(commentId);
```

## 🛡️ Security Features

### Implemented
- ✅ JWT token-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Input validation and sanitization
- ✅ CORS protection
- ✅ Rate limiting (15 req/15min per IP)
- ✅ Stricter rate limiting for auth endpoints (5 attempts/15min)
- ✅ Helmet security headers
- ✅ Request logging (Morgan)

### Production Recommendations
1. **Use environment variables** for all sensitive data
2. **Enable HTTPS** in production
3. **Use MongoDB Atlas** instead of local MongoDB
4. **Set strong JWT_SECRET** (minimum 32 characters)
5. **Enable database backups**
6. **Use a reverse proxy** (Nginx) in front of Node
7. **Monitor API usage** and implement alerting
8. **Keep dependencies updated**: `npm audit fix`

## 📦 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new user account |
| POST | `/api/auth/login` | User login with email/password |
| GET | `/api/auth/verify` | Verify JWT token (protected) |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts` | List all posts (with filters) |
| GET | `/api/posts/:id` | Get single post |
| POST | `/api/posts` | Create post (protected) |
| PUT | `/api/posts/:id` | Update post (protected) |
| DELETE | `/api/posts/:id` | Delete post (protected) |
| POST | `/api/posts/:id/like` | Like/unlike post (protected) |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/:id` | Get user profile |
| GET | `/api/users/top/contributors` | Get top contributors |
| PUT | `/api/users/:id` | Update profile (protected) |
| POST | `/api/users/:id/follow` | Follow user (protected) |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/comments/post/:postId` | Get post comments |
| POST | `/api/comments` | Create comment (protected) |
| PUT | `/api/comments/:id` | Update comment (protected) |
| DELETE | `/api/comments/:id` | Delete comment (protected) |
| POST | `/api/comments/:id/like` | Like comment (protected) |

## 🗄️ Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  bio: String,
  avatar: String (URL),
  initials: String,
  avatarColor: String,
  role: 'user' | 'moderator' | 'admin',
  isVerified: Boolean,
  followers: [User refs],
  following: [User refs],
  postsCount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Post
```javascript
{
  title: String,
  content: String,
  excerpt: String,
  category: 'news' | 'scholarship' | 'hackathon' | 'learning' | 'community',
  author: User ref,
  featured: Boolean,
  tags: [String],
  sourceUrl: String,
  likes: [User refs],
  likesCount: Number,
  views: Number,
  commentsCount: Number,
  published: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Comment
```javascript
{
  content: String,
  post: Post ref,
  author: User ref,
  parentComment: Comment ref (for nested replies),
  likes: [User refs],
  likesCount: Number,
  approved: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Deployment

### Deploy Backend (Heroku/Vercel)

#### Using Heroku/ RENDER
```bash
# Install Heroku CLI
# Login: heroku login
# Create app: heroku create your-app-name
# Set environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set MONGODB_URI=your-mongodb-uri

# Deploy
git push heroku main
```

#### Using Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --env-file .env.production
```

### Deploy Frontend

#### Vercel
```bash
cd client
vercel --prod
```

#### Netlify
```bash
# Drag and drop client folder to Netlify
# Or use CLI: npm install -g netlify-cli
```

#### GitHub Pages
```bash
# Push to gh-pages branch for automatic hosting
```

## 🐛 Troubleshooting

### MongoDB Connection Error
```
✗ Database connection failed: connect ECONNREFUSED
```
**Solution:** Ensure MongoDB is running and MONGODB_URI is correct

### CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:** Update CORS settings in server.js or update API baseURL in client

### JWT Token Expired
```
Error: Token has expired
```
**Solution:** User needs to login again. Frontend clears token and redirects to login

### Posts not loading
1. Check browser console for errors
2. Verify backend is running on correct port
3. Check Network tab to see API requests
4. Ensure MongoDB has sample data

## 📚 Development Tips

### Frontend Development
- Use browser DevTools Console to debug
- Check Network tab to see API calls
- Use `window.app` to access app instance in console
- Check `localStorage` for stored token

### Backend Development
- Use Postman or Insomnia to test API endpoints
- Check server logs for request details
- Use `nodemon` for auto-reload during development
- Test validation with invalid data

### Database Debugging
```bash
# Connect to MongoDB locally
mongo

# View databases
show databases

# Use techhq database
use techhq

# View collections
show collections

# Query users
db.users.find().pretty()
```

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Official Guide](https://docs.mongodb.com/)
- [JWT Introduction](https://jwt.io/)
- [REST API Best Practices](https://restfulapi.net/)

## 📝 Notes

- Default environment is 'development'
- Posts require authentication to create
- Rate limiting is global per IP
- Passwords must contain uppercase, lowercase, and numbers
- All timestamps are in UTC

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

---

**Questions?** Check the logs, browser console, and server output for detailed error messages.

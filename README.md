# 🚀 TechHQ - Production-Ready Tech News Platform

A modern, full-stack technical news and learning platform serving Africa's tech community. Built with Node.js, Express, MongoDB, and vanilla JavaScript.

## ✨ Features

### Core Functionality
- 📰 **Breaking tech news** - Share and discover latest technology updates
- 🎓 **Scholarship finder** - Curated scholarships for tech professionals
- ⚡ **Hackathon tracker** - Find and track hackathon opportunities
- 📚 **Learning resources** - Community-curated courses and tutorials
- 💬 **Community discussions** - Connect with other tech enthusiasts

### Technical Features
- ✅ **Full-stack architecture** - Scalable Node.js + MongoDB backend
- 🔐 **Secure authentication** - JWT-based user authentication with password hashing
- 🎨 **Dark/Light theme** - Beautiful, responsive UI with instant theme switching
- 📱 **Mobile responsive** - Works perfectly on all devices
- 🔍 **Advanced filtering** - Search, category filters, and sorting
- 💬 **Comments system** - Threaded discussions with nested replies
- ❤️ **Social features** - Like posts, follow users, trending content
- ⚙️ **Production-ready** - Security headers, rate limiting, input validation

## 🏗️ Project Structure

```
├── server/                  # Node.js/Express API backend
│   ├── controllers/         # Business logic
│   ├── models/              # MongoDB data models
│   ├── routes/              # API endpoints
│   ├── middleware/          # Auth, validation
│   ├── server.js            # Entry point
│   ├── package.json         # Dependencies
│   ├── Dockerfile           # Docker configuration
│   └── .env.example         # Environment template
│
├── client/                  # Frontend application
│   ├── index.html           # Main entry point
│   ├── css/                 # Stylesheets
│   │   ├── styles.css       # Main styles
│   │   └── responsive.css   # Mobile responsive
│   └── js/                  # JavaScript modules
│       ├── api.js           # API service layer
│       ├── state.js         # State management
│       ├── ui.js            # UI utilities
│       ├── particles.js     # Canvas animations
│       └── app.js           # Main application
│
├── docker-compose.yml       # Docker Compose setup
├── SETUP_GUIDE.md          # Detailed setup instructions
└── .gitignore              # Git ignore rules
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone and navigate:**
   ```bash
   cd "ATECH NEWS HUB"
   ```

2. **Setup backend:**
   ```bash
   cd server
   npm install
   cp .env.example .env
   # Edit .env with your MongoDB URI and JWT secret
   npm run dev
   ```

   Required S3 upload settings:
   ```env
   AWS_S3_BUCKET=your-bucket-name
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-access-key
   AWS_SECRET_ACCESS_KEY=your-secret-key
   AWS_S3_KEY_PREFIX=uploads
   # Optional: CDN/custom domain, for example https://cdn.example.com
   AWS_S3_PUBLIC_URL_BASE=
   ```

3. **Setup frontend:**
   ```bash
   cd ../client
   # Serve using any local server (Python, Node, Live Server, etc)
   python -m http.server 3000
   ```

4. **Access the app:**
   ```
   http://localhost:3000
   ```

For detailed setup instructions, see [SETUP_GUIDE.md](./SETUP_GUIDE.md)

## 🐳 Docker Setup (Recommended)

Quickest way to run with MongoDB included:

```bash
docker-compose up
```

This starts:
- MongoDB on `localhost:27017`
- API server on `localhost:5000`
- Frontend: Visit `localhost:3000` in your browser

## 📖 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify token

### Posts Endpoints
- `GET /api/posts` - List posts with filters
- `POST /api/posts` - Create post (authenticated)
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike

### Users Endpoints
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update profile
- `GET /api/users/top/contributors` - Top contributors
- `POST /api/users/:id/follow` - Follow user

### Comments Endpoints
- `GET /api/comments/post/:postId` - Get post comments
- `POST /api/comments` - Create comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

Full API documentation available in [SETUP_GUIDE.md](./SETUP_GUIDE.md#-api-endpoints)

## 🔐 Security

### Implemented
- ✅ JWT authentication with secure token storage
- ✅ Password hashing with bcryptjs (10 salt rounds)
- ✅ Input validation and sanitization (express-validator)
- ✅ CORS protection with configurable origins
- ✅ Rate limiting (100 req/15min global, 5 req/15min for auth)
- ✅ Security headers (Helmet)
- ✅ Request logging and monitoring (Morgan)
- ✅ Protected routes with role-based access

### Production Checklist
- [ ] Set strong JWT_SECRET (32+ characters)
- [ ] Use HTTPS in production
- [ ] Configure CORS for production domain
- [ ] Use MongoDB Atlas instead of local DB
- [ ] Enable database backups
- [ ] Set up error logging service
- [ ] Use reverse proxy (Nginx) in front of Node
- [ ] Keep dependencies updated

## 🎨 UI/UX Features

### Design System
- Modern, minimalist tech aesthetic
- Dual theme (dark/light) with system preference detection
- Smooth animations and transitions
- Accessible color contrast ratios
- Responsive grid-based layout

### Navigation
- Intuitive category filtering
- Advanced search functionality
- Trending section
- Top contributors showcase
- Related hackathons

### Responsiveness
- Desktop: 3-column layout (sidebar + feed + sidebar)
- Tablet: 2-column layout (sidebar hidden)
- Mobile: Single column layout

## 🚀 Deployment

### Backend Deployment
- **Heroku**: `git push heroku main`
- **Vercel**: `vercel`
- **Railway**: Connect Git repo
- **DigitalOcean**: Use Docker image

### Frontend Deployment
- **Vercel**: Drag & drop or `vercel --prod`
- **Netlify**: Drag & drop
- **GitHub Pages**: Push to `gh-pages`
- **Any static host**: Serve the `client` folder

See [SETUP_GUIDE.md](./SETUP_GUIDE.md#-deployment) for detailed deployment instructions.

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18
- **Database**: MongoDB 7.0
- **Authentication**: JWT + bcryptjs
- **Validation**: express-validator
- **Security**: Helmet, CORS, rate-limit
- **Monitoring**: Morgan

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Grid, Flexbox, CSS Variables
- **JavaScript** - Vanilla (no frameworks)
- **Canvas** - Animated particle effects
- **Storage**: localStorage for auth tokens

## 📊 Database Design

### Models
- **User** - Profiles, authentication, followers
- **Post** - Articles, news, updates
- **Comment** - Nested discussions
- **Indexes** - Optimized queries for common searches

See [SETUP_GUIDE.md](./SETUP_GUIDE.md#-database-schema) for detailed schema.

## 📝 Content Categories

1. **Tech News** 📡 - Breaking technology updates
2. **Scholarships** 🎓 - Educational opportunities
3. **Hackathons** ⚡ - Competition events
4. **Learning** 📚 - Tutorials and courses
5. **Community** 💬 - User discussions

## 🎓 Learning & Development

### For Frontend Development
- No heavy framework dependencies
- Clean, modular JavaScript structure
- API service layer for all requests
- State management system
- Responsive CSS with mobile-first approach

### For Backend Development
- RESTful API design patterns
- Middleware architecture
- MongoDB schema design
- Authentication/authorization flows
- Input validation patterns

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by tech communities across Africa
- Built with modern web standards
- Icons and emojis for visual clarity
- Color scheme optimized for readability

## 📞 Support

### Having Issues?
1. Check [SETUP_GUIDE.md](./SETUP_GUIDE.md#-troubleshooting) for common issues
2. Review server and browser console logs
3. Verify your `.env` configuration
4. Ensure MongoDB is running

### Need Help?
- Browser DevTools Console - Check for client-side errors
- Server Logs - Check terminal where server is running
- Network Tab - Verify API calls and responses

## 🗺️ Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced email notifications
- [ ] AI-powered post recommendations
- [ ] Bookmark and reading list features
- [ ] Direct messaging between users
- [ ] Content moderation dashboard
- [ ] Analytics and insights
- [ ] Multi-language support

## 📚 Additional Resources

- [Express.js Docs](https://expressjs.com/)
- [MongoDB Guide](https://docs.mongodb.com/)
- [JWT Explanation](https://jwt.io/)
- [REST API Best Practices](https://restfulapi.net/)

---

**Built with ❤️ for Africa's tech community**

*TechHQ - Your Tech Headquarters, All in One Place*
"# TechHQ" 

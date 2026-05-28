# TechHQ Platform - New Feature-Based Architecture

## 📋 Overview

The platform has been reorganized from a **layer-based architecture** (controllers, models, routes, services separated by type) to a **feature-based architecture** (code organized by domain/feature). This makes it much easier to:

- **Find related code** - All auth code is in one place
- **Reduce coupling** - Each feature is more independent
- **Scale development** - Easy to add new features
- **Improve maintainability** - Changes to a feature are localized

---

## 🏗️ Architecture Structure

```
ATECH NEWS HUB/
├── server/                              # Backend (Node.js/Express)
│   ├── features/                       # Feature-based organization
│   │   ├── auth/                        # Authentication feature
│   │   │   ├── auth.model.js           # User schema
│   │   │   ├── auth.controller.js      # Auth logic (register, login)
│   │   │   ├── auth.routes.js          # Auth endpoints
│   │   │   └── auth.middleware.js      # Auth middleware (future)
│   │   │
│   │   ├── posts/                       # Posts/Articles feature
│   │   │   ├── posts.model.js          # Post schema
│   │   │   ├── posts.controller.js     # Post CRUD logic
│   │   │   ├── posts.routes.js         # Post endpoints
│   │   │   └── posts.service.js        # Post services (future)
│   │   │
│   │   ├── comments/                    # Comments feature
│   │   │   ├── comments.model.js       # Comment schema
│   │   │   ├── comments.controller.js  # Comment logic
│   │   │   ├── comments.routes.js      # Comment endpoints
│   │   │   └── comments.service.js     # Comment services (future)
│   │   │
│   │   ├── users/                       # User profiles feature
│   │   │   ├── users.controller.js     # User profile logic
│   │   │   ├── users.routes.js         # User endpoints
│   │   │   └── users.service.js        # User services (future)
│   │   │
│   │   └── shared/                      # Shared across all features
│   │       ├── types/types.js          # Type definitions/documentation
│   │       ├── constants/constants.js  # Constants (categories, roles, etc)
│   │       └── config/database.js      # Database config (future)
│   │
│   ├── middleware/                      # Shared middleware layer
│   │   ├── auth.js                     # JWT verification
│   │   ├── validation.js               # Input validation
│   │   └── errorHandler.js             # Error handling
│   │
│   ├── utils/                           # Shared utilities
│   │   └── helpers.js                  # Helper functions
│   │
│   ├── server.js                        # Main entry point
│   └── package.json                     # Dependencies
│
└── client/                              # Frontend (HTML/CSS/JS)
    ├── features/                        # Feature-based organization
    │   ├── auth/                        # Authentication feature
    │   │   ├── components/              # UI components
    │   │   │   ├── login.js            # Login form component
    │   │   │   ├── register.js         # Register form component
    │   │   │   └── logout.js           # Logout button component
    │   │   ├── services/
    │   │   │   └── auth.service.js     # API calls for auth
    │   │   └── state/
    │   │       └── auth.state.js       # Auth state management
    │   │
    │   ├── posts/                       # Posts feature
    │   │   ├── components/
    │   │   │   ├── post-feed.js        # Post list view
    │   │   │   ├── post-card.js        # Post card component
    │   │   │   ├── post-detail.js      # Post detail view
    │   │   │   └── create-post.js      # Create post form
    │   │   ├── services/
    │   │   │   └── posts.service.js    # Posts API calls
    │   │   └── state/
    │   │       └── posts.state.js      # Posts state management
    │   │
    │   ├── comments/                    # Comments feature
    │   │   ├── components/
    │   │   │   ├── comments-list.js    # Comments display
    │   │   │   └── comment-form.js     # Comment input form
    │   │   ├── services/
    │   │   │   └── comments.service.js # Comments API calls
    │   │   └── state/
    │   │       └── comments.state.js   # Comments state management
    │   │
    │   ├── users/                       # Users feature
    │   │   ├── components/
    │   │   │   ├── user-profile.js     # Profile view
    │   │   │   ├── user-card.js        # User card component
    │   │   │   └── contributors.js     # Top contributors list
    │   │   ├── services/
    │   │   │   └── users.service.js    # Users API calls
    │   │   └── state/
    │   │       └── users.state.js      # Users state management
    │   │
    │   └── shared/                      # Shared across all features
    │       ├── types/types.js          # Type definitions (JSDoc)
    │       ├── constants/constants.js  # Constants
    │       ├── config/api.config.js    # API configuration
    │       └── utils/helpers.js        # Utility functions
    │
    ├── assets/                          # Static assets
    │   ├── css/
    │   │   ├── styles.css
    │   │   └── responsive.css
    │   └── images/
    │
    ├── index.html                       # Main HTML file
    └── app.js                           # Main app entry point
```

---

## 🔗 How Frontend and Backend Communicate

### 1. **API Configuration** (`client/features/shared/config/`)

Frontend uses centralized API endpoints:

```javascript
// api.config.js defines all endpoints
const API_CONFIG = {
  endpoints: {
    auth: {
      register: '/auth/register',  // Makes call to server/features/auth/
      login: '/auth/login'
    },
    posts: {
      list: '/posts',              // Makes call to server/features/posts/
      create: '/posts'
    }
  }
};
```

### 2. **Service Layer** (`client/features/*/services/`)

Each frontend feature has a service that calls the backend:

```javascript
// client/features/posts/services/posts.service.js
class PostsService {
  async getPosts(filters) {
    return this._request('GET', API_CONFIG.endpoints.posts.list, filters);
  }
}
```

Calls backend endpoint:
```
GET http://localhost:5000/api/posts
```

Handled by:
```
server/features/posts/posts.controller.js → getPosts()
        ↓ (routes through)
server/features/posts/posts.routes.js → router.get('/', ...)
```

### 3. **Data Flow**

```
Frontend                              Backend
─────────────────────────────────────────────────

User clicks "Like Post"
        ↓
posts.component.js
        ↓
await postsService.likePost(postId)
        ↓
POST /api/posts/:id/like          →  posts.routes.js
                                       ↓
                                   posts.controller.js
                                       ↓
                                   posts.model.js
                                       ↓
                              MongoDB (update likes)
                                       ↓
        ← {status: success, likesCount: 42}
        ↓
postsState.updatePost()
        ↓
UI updates (re-render)
```

---

## 📦 Shared Resources Between Frontend & Backend

Both frontend and backend import from shared files for consistency:

### Types (`/features/shared/types/`)
- User structure
- Post schema
- Comment structure
- API responses

### Constants (`/features/shared/constants/`)
- Post categories: `['news', 'scholarship', 'hackathon', 'learning', 'community']`
- User roles: `['user', 'moderator', 'admin']`
- HTTP status codes
- Error messages

### Example Usage

**Backend:**
```javascript
// server/features/posts/posts.controller.js
const { POST_CATEGORIES, PAGINATION } = require('../shared/constants/constants');

exports.getPosts = async (req, res) => {
  const { category, page = 1, limit = PAGINATION.DEFAULT_LIMIT } = req.query;
  
  if (category && !Object.values(POST_CATEGORIES).includes(category)) {
    return res.status(400).json({ message: 'Invalid category' });
  }
};
```

**Frontend:**
```javascript
// client/features/posts/components/post-feed.js
const { POST_CATEGORIES, PAGINATION } = require('../../shared/constants/constants');

function renderCategories() {
  return Object.entries(CATEGORY_LABELS).map(([key, label]) => (
    `<option value="${key}">${label}</option>`
  ));
}
```

---

## 🎯 Feature Organization Pattern

Each feature follows the same pattern:

### Backend Feature Structure
```
server/features/[feature]/
├── [feature].model.js      # Database schema (Mongoose)
├── [feature].controller.js # Business logic & request handlers
├── [feature].routes.js     # API endpoints
├── [feature].service.js    # Business logic helpers (optional)
└── [feature].middleware.js # Feature-specific middleware (optional)
```

### Frontend Feature Structure
```
client/features/[feature]/
├── components/             # UI components
│   ├── [feature]-list.js
│   ├── [feature]-form.js
│   └── [feature]-detail.js
├── services/
│   └── [feature].service.js # API communication
└── state/
    └── [feature].state.js   # State management
```

---

## 🔄 Communication Between Features

Features can communicate through shared state and services:

### Example: Comment Feature Using Auth & Posts

```javascript
// client/features/comments/components/comment-form.js

// Imports from other features
const authState = require('../../auth/state/auth.state');
const postsState = require('../../posts/state/posts.state');
const commentsService = require('../services/comments.service');

async function submitComment(content) {
  const userId = authState.getUser()._id;  // From auth state
  const postId = postsState.currentPost._id; // From posts state
  
  const comment = await commentsService.createComment({
    content,
    post: postId,
    author: userId
  });
  
  commentsState.addComment(comment); // Update comments state
}
```

---

## 🚀 Adding a New Feature

To add a new feature (e.g., `notifications`):

### Backend
1. Create `server/features/notifications/notifications.model.js`
2. Create `server/features/notifications/notifications.controller.js` with your logic
3. Create `server/features/notifications/notifications.routes.js` with endpoints
4. Update `server/server.js` to import and use the routes:
   ```javascript
   const notificationRoutes = require('./features/notifications/notifications.routes');
   app.use('/api/notifications', notificationRoutes);
   ```

### Frontend
1. Create `client/features/notifications/` folder structure
2. Create `client/features/notifications/services/notifications.service.js`
3. Create `client/features/notifications/state/notifications.state.js`
4. Create components in `client/features/notifications/components/`
5. Update `client/app.js` to initialize the service and state

---

## 🔐 Best Practices

### 1. Import Paths
Use relative paths for imports within the same feature:
```javascript
// ✅ Good - within same feature
const postsModel = require('./posts.model');
const { POST_CATEGORIES } = require('../shared/constants/constants');

// ❌ Avoid - unnecessary nesting
const postsModel = require('../../../server/features/posts/posts.model');
```

### 2. State Management
Initialize state objects and import services at the module level:
```javascript
// client/features/posts/components/post-list.js
const postsService = require('../services/posts.service');
const postsState = require('../state/posts.state');

// Use the singleton instances throughout the component
postsService.getPosts();
postsState.subscribe((eventType) => {
  if (eventType === 'postsChanged') renderPosts();
});
```

### 3. API Communication
Always use the service layer for API calls, never call fetch directly in components:
```javascript
// ❌ Avoid - direct fetch in component
fetch('/api/posts');

// ✅ Good - use service layer
postsService.getPosts();
```

---

## 📡 Server Integration (Main Entry Point)

Update `server/server.js` to import feature routes:

```javascript
// server/server.js
const authRoutes = require('./features/auth/auth.routes');
const postRoutes = require('./features/posts/posts.routes');
const commentRoutes = require('./features/comments/comments.routes');
const userRoutes = require('./features/users/users.routes');

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/users', userRoutes);
```

---

## 🔍 Finding Code

With feature-based architecture, it's easy to locate code:

- **"How does authentication work?"** → `server/features/auth/` & `client/features/auth/`
- **"How are posts created?"** → `server/features/posts/posts.controller.js` & `client/features/posts/`
- **"Where are API endpoints?"** → `server/features/[feature]/[feature].routes.js`
- **"Where is a constant defined?"** → `server/features/shared/constants/constants.js`

---

## 🎨 Conclusion

The **feature-based architecture** provides:

✅ **Better organization** - Related code is located together
✅ **Easier maintenance** - Changes are localized to a feature
✅ **Clearer dependencies** - See what each feature depends on
✅ **Scalability** - Easy to add new features without touching existing code
✅ **Team efficiency** - Different team members can work on different features
✅ **Code reuse** - Shared services across features
✅ **Testing** - Feature tests are easier to write and manage

---

**Last Updated:** May 26, 2026

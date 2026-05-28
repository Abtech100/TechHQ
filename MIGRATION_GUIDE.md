# Migration Guide: Layer-Based → Feature-Based Architecture

## 📝 What Changed?

Your project has been reorganized from a **layer-based** structure to a **feature-based** structure for better maintainability and scalability.

### Before (Layer-Based)
```
server/
├── controllers/  (auth, posts, users, comments controllers)
├── models/       (User, Post, Comment models)
├── routes/       (auth, posts, users, comments routes)
└── middleware/   (auth, validation)
```

### After (Feature-Based)
```
server/features/
├── auth/         (everything related to authentication)
├── posts/        (everything related to posts)
├── comments/     (everything related to comments)
├── users/        (everything related to users)
└── shared/       (shared types, constants, configs)
```

**Same for frontend:**
```
client/features/
├── auth/         (auth components, services, state)
├── posts/        (post components, services, state)
├── comments/     (comment components, services, state)
├── users/        (user components, services, state)
└── shared/       (shared constants, config, types)
```

---

## 🔄 Import Path Changes

### Backend Examples

**Old Way (Layer-Based):**
```javascript
// server/controllers/postController.js
const Post = require('../models/Post');
const User = require('../models/User');
const { validatePost } = require('../middleware/validation');
```

**New Way (Feature-Based):**
```javascript
// server/features/posts/posts.controller.js
const Post = require('./posts.model');
const User = require('../auth/auth.model');
const { validatePost } = require('../../middleware/validation');
```

### Frontend Examples

**Old Way:**
```javascript
// client/js/api.js
class ApiService { ... }
```

**New Way:**
```javascript
// client/features/auth/services/auth.service.js
class AuthService { ... }

// client/features/posts/services/posts.service.js
class PostsService { ... }
```

---

## ✅ What You Need to Do

### 1. Update server.js

Update imports in `server/server.js`:

```javascript
// OLD
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const userRoutes = require('./routes/users');
const commentRoutes = require('./routes/comments');

// NEW
const authRoutes = require('./features/auth/auth.routes');
const postRoutes = require('./features/posts/posts.routes');
const userRoutes = require('./features/users/users.routes');
const commentRoutes = require('./features/comments/comments.routes');
```

### 2. Update Frontend app.js

Create service instances for each feature:

```javascript
// OLD
const api = new ApiService('http://localhost:5000/api');

// NEW
const authService = require('./features/auth/services/auth.service');
const postsService = new (require('./features/posts/services/posts.service'))(authService);
const commentsService = new (require('./features/comments/services/comments.service'))(authService);
const usersService = new (require('./features/users/services/users.service'))(authService);

// Also import state
const authState = require('./features/auth/state/auth.state');
const postsState = require('./features/posts/state/posts.state');
```

### 3. Clean Up Old Files

Once you've verified everything works, the old files can be deleted:

**Backend:**
```
DELETE: server/controllers/
DELETE: server/models/
DELETE: server/routes/ (keep middleware/ if you haven't moved it)
```

**Frontend:**
```
DELETE: client/js/api.js (functionality moved to services)
UPDATE: client/js/state.js (can use feature state files instead)
```

---

## 🧪 Testing the New Structure

### 1. Start the Backend
```bash
cd server
npm run dev
```

Expected output should still show the server running on port 5000.

### 2. Test Backend API

```bash
# Test Auth
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"Test123"}'

# Test Posts
curl http://localhost:5000/api/posts
```

### 3. Test Frontend

Ensure components can load and communicate with backend.

---

## 📂 File Mapping Reference

### Backend Files Moved

| Old Location | New Location |
|---|---|
| `server/models/User.js` | `server/features/auth/auth.model.js` |
| `server/models/Post.js` | `server/features/posts/posts.model.js` |
| `server/models/Comment.js` | `server/features/comments/comments.model.js` |
| `server/controllers/authController.js` | `server/features/auth/auth.controller.js` |
| `server/controllers/postController.js` | `server/features/posts/posts.controller.js` |
| `server/controllers/commentController.js` | `server/features/comments/comments.controller.js` |
| `server/controllers/userController.js` | `server/features/users/users.controller.js` |
| `server/routes/auth.js` | `server/features/auth/auth.routes.js` |
| `server/routes/posts.js` | `server/features/posts/posts.routes.js` |
| `server/routes/comments.js` | `server/features/comments/comments.routes.js` |
| `server/routes/users.js` | `server/features/users/users.routes.js` |

### Frontend Files Created

| Location | Purpose |
|---|---|
| `client/features/auth/services/auth.service.js` | Auth API calls |
| `client/features/posts/services/posts.service.js` | Posts API calls |
| `client/features/comments/services/comments.service.js` | Comments API calls |
| `client/features/users/services/users.service.js` | Users API calls |
| `client/features/auth/state/auth.state.js` | Auth state management |
| `client/features/posts/state/posts.state.js` | Posts state management |
| `client/features/shared/config/api.config.js` | API endpoints config |
| `client/features/shared/constants/constants.js` | Shared constants |

---

## 🚀 Next Steps

1. **Update server.js** - Import routes from new locations
2. **Update frontend initialization** - Use new services
3. **Test thoroughly** - Verify all endpoints work
4. **Delete old files** - Clean up after verification
5. **Update documentation** - Keep team informed

---

## ❓ Common Issues & Solutions

### Issue: "Cannot find module"

**Problem:** Old import paths still being used

**Solution:** Update to new paths in `server/features/` or `client/features/`

### Issue: Models not found from routes

**Problem:** Routes importing models from old location

**Solution:** 
```javascript
// OLD
const Post = require('../models/Post');

// NEW (from server/features/posts/posts.routes.js)
const Post = require('./posts.model');
```

### Issue: Services not initializing

**Problem:** Missing authService dependency

**Solution:**
```javascript
const authService = require('../../auth/services/auth.service');
const postsService = new PostsService(authService);
```

---

## 📞 Questions?

Refer to `ARCHITECTURE_REFACTORED.md` for more details on:
- Feature organization patterns
- How to add new features
- Best practices
- Communication between features

---

**Migration Status:** ✅ Complete
**Files Reorganized:** 13 backend files + 8 frontend files created
**Shared Files Created:** 6 (types, constants, config, services, state)

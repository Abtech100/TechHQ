# TechHQ

TechHQ is a full-stack tech community platform for news, scholarships, hackathons, learning resources, and community posts. The frontend is built with plain HTML, CSS, and JavaScript. The backend is an Express API backed by MongoDB.

## Current App

The app is organized around five browser pages:

- `client/PAGES/TechHQ.html` - main feed and configurable homepage hero.
- `client/PAGES/auth.html` - user login and registration.
- `client/PAGES/admin.html` - admin dashboard for users, posts, listings, learning content, announcements, and settings.
- `client/PAGES/scholarships.html` - scholarship and grant discovery.
- `client/PAGES/hackathons.html` - hackathon discovery and registration links.
- `client/PAGES/learning.html` - learning roadmaps, challenges, and resources.

The API lives in `server/` and exposes feature-based routes under `/api`.

## Features

- User registration and login with JWT authentication.
- Admin login with MFA support.
- Posts, comments, likes, contributors, reports, and moderation tools.
- Scholarships, hackathons, learning resources, roadmaps, and challenges.
- Admin-editable homepage hero image, text, CTA labels, stats, and SEO defaults.
- Image upload support through S3-compatible storage using AWS SDK for JavaScript v3.
- CORS configured for common local frontend dev servers.
- Public settings and listing cache for faster read-heavy pages.
- Input validation, security headers, rate limiting, and audit logging for settings changes.

## Project Structure

```text
ATECH NEWS HUB/
  client/
    PAGES/
      TechHQ.html
      admin.html
      auth.html
      scholarships.html
      hackathons.html
      learning.html
    css/
      styles.css
      responsive.css
    js/
      api.js
      config.js
      dom.js
      state.js
      ui.js
      particles.js
  server/
    features/
      auth/
      posts/
      comments/
      users/
      scholarships/
      hackathons/
      Learning/
      announcements/
      reports/
      settings/
      admin/
    middleware/
    models/
    scripts/
    services/
    uploads/
    server.js
    package.json
  docker-compose.yml
  PROJECT_SUMMARY.md
  README.md
```

## Requirements

- Node.js 20+ recommended (the production image uses Node.js 22).
- npm 9+.
- MongoDB local, Docker, or MongoDB Atlas.
- Cloudflare R2 storage is optional in development and recommended for production. The API uses AWS SDK v3's S3-compatible client for uploads and signed read URLs. If `R2_BUCKET` is empty, uploads are saved locally under `server/uploads`.

## Local Setup

Install backend dependencies:

```bash
cd server
npm install
```

For direct API development, copy `server/.env.example` to `server/.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/techhq
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRY=30d
CLIENT_URL=http://127.0.0.1:5500
ALLOWED_ORIGINS=http://127.0.0.1:5500,http://localhost:5500,http://localhost:3000
PASSWORD_RESET_URL=http://127.0.0.1:5500/client/PAGES/auth.html

STORAGE_PROVIDER=r2
R2_BUCKET=
R2_REGION=auto
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_FORCE_PATH_STYLE=false
R2_PUBLIC_URL_BASE=
R2_KEY_PREFIX=uploads
```

For R2, create an API token with Object Read & Write access limited to this bucket. Copy the complete access key and secret, set the endpoint to `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`, and keep the region as `auto`. Never expose these credentials in frontend code. The legacy `AWS_*` variables remain supported for other S3-compatible providers.

Start the backend:

```bash
cd server
npm run dev
```

Serve the frontend with Live Server or another static server. Common local URLs:

```text
http://127.0.0.1:5500/client/PAGES/TechHQ.html
http://127.0.0.1:5500/client/PAGES/admin.html
```

The frontend API base defaults to:

```text
http://localhost:5000/api
```

You can override it in the browser console:

```js
localStorage.setItem('techHQ_apiBase', 'http://localhost:5000/api');
location.reload();
```

To clear a bad API override:

```js
localStorage.removeItem('techHQ_apiBase');
location.reload();
```

## Admin Setup

Create an admin account:

```bash
cd server
npm run create-admin
```

Then open:

```text
client/PAGES/admin.html
```

Admin settings can update:

- Site name, tagline, and logo URL.
- Homepage hero title, subtitle, background image, CTA labels, and CTA URL.
- Homepage stat values.
- Default SEO title and description.
- Feature toggles.

## Media And Uploads

The server exposes local development uploads at:

```text
http://localhost:5000/uploads/<file-name>
```

With no S3 bucket configured, admin uploads are stored locally and returned as `/uploads/...` keys.

When the frontend is served from Live Server on port `5500`, do not use plain `/uploads/...` as a permanent image URL because that points to the frontend server. Use either:

```text
http://localhost:5000/uploads/<file-name>
```

or upload/select the image from the admin settings panel so the app resolves it through the API.

## API Overview

Base URL:

```text
http://localhost:5000/api
```

Important endpoints:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/admin/login`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/change-password`
- `GET /auth/verify`
- `GET /posts`
- `POST /posts`
- `POST /comments`
- `GET /comments/post/:postId`
- `GET /scholarships`
- `POST /scholarships/:id/click`
- `GET /hackathons`
- `POST /hackathons/:id/click`
- `GET /learning`
- `GET /learning/roadmaps`
- `GET /learning/challenges`
- `GET /settings/public`
- `POST /settings`
- `GET /health`
- `GET /health/ready`

## CORS Notes

The backend allows common development origins including:

- `http://127.0.0.1:5500`
- `http://localhost:5500`
- `http://localhost:3000`
- `http://127.0.0.1:3000`
- `http://localhost:5000`

If login requests return `405 Method Not Allowed`, check that the browser is not posting to the static frontend server. In DevTools Network, the request URL should be:

```text
http://localhost:5000/api/auth/admin/login
```

not:

```text
http://127.0.0.1:5500/api/auth/admin/login
```

## Testing

Run backend tests:

```bash
cd server
npm test -- --runInBand
```

Current coverage includes settings validation. More integration tests should be added for auth, posts, uploads, admin settings, and public listing endpoints.

## Docker

Copy the root `.env.example` to `.env`, replace every placeholder, and keep that file out of version control. Compose uses the root environment file for MongoDB credentials and API configuration; do not use it as a replacement for `server/.env` when running the API directly.

Start MongoDB and the API:

```bash
docker-compose up --build
```

Services:

- MongoDB: `localhost:27017`
- API: `localhost:5000`

The frontend is static and can be served separately from `client/`.

## Launch Checklist

- Set a strong `JWT_SECRET`.
- Use MongoDB Atlas or a managed MongoDB service.
- Configure `ALLOWED_ORIGINS` to the production frontend domain only.
- Enable HTTPS.
- Configure S3 or another object storage provider for uploads.
- Add monitoring, structured error logging, and alerting.
- Add database backups.
- Configure `PASSWORD_RESET_URL` to the deployed auth route.
- Configure SMTP before enabling password recovery and contact notifications.
- Configure S3-compatible storage for multi-instance deployments; local uploads are for development only.
- Run the test suite with a disposable MongoDB instance and add CI coverage thresholds.
- Replace placeholder branding, metadata, and domain values before publishing.

## Troubleshooting

Admin login returns 405:

1. Hard refresh the browser.
2. Run `localStorage.removeItem('techHQ_apiBase')` in DevTools.
3. Confirm the request URL is `http://localhost:5000/api/auth/admin/login`.
4. Restart the backend server.

Hero image returns 404 from `127.0.0.1:5500/uploads/...`:

Use `http://localhost:5000/uploads/...` or set the image through Admin > Settings > TechHQ Hero.

API cannot connect:

1. Confirm the backend is running on port `5000`.
2. Visit `http://localhost:5000/api/health`.
3. Confirm MongoDB is running and `MONGODB_URI` is correct.

## License

MIT.

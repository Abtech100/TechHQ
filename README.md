# TechHQ

TechHQ is a full-stack technology community platform that helps users discover and share technology news, scholarships, hackathons, and learning opportunities.

Users can create profiles, publish posts, comment, like content, follow contributors, report issues, and track learning progress. Administrators manage platform content, users, announcements, homepage settings, analytics, and moderation.

## Key capabilities

- Community posts with categories, tags, images, likes, views, comments, reports, and a 15-minute editing window.
- Scholarship, grant, and hackathon discovery with deadlines, rewards, filters, and click tracking.
- Learning resources, roadmaps, challenges, and user progress tracking.
- User authentication with JWT sessions and protected profile operations.
- MFA-protected administrator access and content management.
- Homepage hero, calls to action, statistics, and SEO settings managed from the admin dashboard.
- Secure image and document uploads with local development storage or Cloudflare R2 production storage.
- Responsive, accessible frontend pages for desktop, tablet, and mobile layouts.

## Technology stack

### Frontend

- HTML5, CSS3, and browser JavaScript.
- Feature-based client services and state modules.
- Responsive shared navigation, accessibility helpers, and API integration.

### Backend

- Node.js and Express.
- MongoDB with Mongoose.
- JWT authentication and administrator MFA.
- Express Validator, Helmet, CORS, compression, Morgan, and rate limiting.
- AWS SDK for JavaScript v3 for Cloudflare R2 and S3-compatible storage.
- Nodemailer for email workflows.

## Project structure

```text
.
├── client/
│   ├── PAGES/                 Website pages
│   ├── css/                  Shared and responsive styles
│   ├── js/                   API, navigation, UI, and accessibility code
│   └── features/             Frontend feature services and state
├── server/
│   ├── features/             API routes and controllers
│   ├── models/               Mongoose models
│   ├── middleware/           Authentication and validation
│   ├── services/             Uploads, email, caching, and configuration
│   ├── scripts/              Operational scripts
│   └── server.js             Express application entry point
├── docker-compose.yml         Local MongoDB and API stack
├── docker-compose.production.yml  Production API container
├── docker.env.example         Production environment template
├── vercel.json                Static deployment configuration
└── README.md
```

## Main pages

| Page | Location |
| --- | --- |
| Home feed | `client/PAGES/TechHQ.html` |
| Authentication | `client/PAGES/auth.html` |
| Admin dashboard | `client/PAGES/admin.html` |
| Scholarships | `client/PAGES/scholarships.html` |
| Hackathons | `client/PAGES/hackathons.html` |
| Learning | `client/PAGES/learning.html` |
| About | `client/PAGES/about.html` |
| Contact | `client/PAGES/contact.html` |

## Local development

Requirements: Node.js 20+, npm 9+, and MongoDB 7+ or MongoDB Atlas.

Install and start the API:

```bash
cd server
npm install
npm run dev
```

Create `server/.env` with the required values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/techhq
JWT_SECRET=use-a-long-random-secret
CLIENT_URL=http://localhost:5500
ALLOWED_ORIGINS=http://localhost:5500
```

Serve the frontend from `client/` using VS Code Live Server or another static server, then open:

```text
http://localhost:5500/PAGES/TechHQ.html
```

The API runs at `http://localhost:5000/api` during local development.

## Storage and media

Development uploads can be stored locally under `server/uploads`. Production deployments should use Cloudflare R2 or another private S3-compatible bucket.

R2 configuration uses:

```env
STORAGE_PROVIDER=r2
R2_BUCKET=your-bucket-name
R2_REGION=auto
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret-key
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
```

The API uses signed read URLs for private objects. Storage credentials must remain server-side and must never be included in frontend code.

## Administration

Create an administrator from the `server/` directory:

```bash
npm run create-admin
```

The setup process enables MFA and prints the authenticator setup secret. Administrators use `client/PAGES/admin.html` to manage users, posts, listings, learning content, announcements, reports, analytics, uploads, and site settings.

## API overview

The backend exposes feature-based routes under `/api`:

- `/auth` — registration, login, password recovery, and verification.
- `/posts` — community posts, views, likes, and editing.
- `/comments` — post comments and comment likes.
- `/users` — profiles, contributors, follows, and administration.
- `/scholarships` and `/hackathons` — listings and click tracking.
- `/learning` — resources, roadmaps, challenges, and progress.
- `/settings`, `/announcements`, `/reports`, `/contact`, and `/admin` — platform management features.
- `/upload` and `/file` — authenticated media operations.

Health endpoints are available at `/api/health` and `/api/health/ready`.

## Testing

Run backend tests from `server/`:

```bash
npm test -- --runInBand
```

Database-dependent tests use `TEST_MONGODB_URI` and should run against a disposable test database.

## Deployment

The frontend is a static site and can be hosted on Vercel or another static hosting provider. The API should be deployed separately on a Node.js-compatible platform or with `server/Dockerfile`.

Production requires:

- Managed MongoDB with backups.
- HTTPS and restricted `ALLOWED_ORIGINS`.
- A strong `JWT_SECRET`.
- Cloudflare R2 or durable object storage for uploads.
- Production `CLIENT_URL`, `API_URL`, and `PASSWORD_RESET_URL` values.
- SMTP configuration for password recovery and notification emails.
- Monitoring, logging, rate-limit review, and credential rotation.

For local development, Docker Compose can start MongoDB and the API together:

```bash
docker compose up --build
```

For deployment, use `docker-compose.production.yml`. It runs only the API container and expects a managed MongoDB instance, private R2 storage, and a reverse proxy or hosting platform to provide HTTPS:

```bash
cp docker.env.example .env.production
# Replace every placeholder in .env.production.
docker compose --env-file .env.production -f docker-compose.production.yml up --build -d
```

The production Compose file binds the API to `127.0.0.1` by default, runs as a non-root user with a read-only filesystem, drops Linux capabilities, rotates container logs, and persists only the local upload fallback volume. Set `API_BIND_ADDRESS=0.0.0.0` only when the deployment platform requires direct container access.

## License

This project is licensed under the MIT License.

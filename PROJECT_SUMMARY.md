# TECHHQ Engineering Summary

TECHHQ is a static, responsive frontend backed by a feature-oriented Express and MongoDB API. The product combines technology news, community posts, comments, scholarships, hackathons, learning resources, and an administration console.

## Current Product Surface

- Public feed with search, categories, likes, comments, reporting, and 15-minute post editing.
- User authentication, profile editing, upload-based avatars, password recovery, and password changes.
- Opportunity discovery for scholarships and hackathons.
- Learning resources, roadmaps, challenges, and authenticated progress tracking.
- Admin moderation for users, posts, comments, reports, listings, announcements, settings, and exports.
- Contact intake with persisted messages and optional SMTP notifications.

## Architecture

- `client/PAGES/` contains the browser pages and page-specific interactions.
- `client/css/styles.css` contains the shared visual system and responsive rules.
- `client/js/api.js` centralizes API access, session storage, timeouts, and upload handling.
- `client/js/accessibility.js` adds shared skip navigation and live-region defaults.
- `server/features/` contains feature routes, controllers, and models.
- `server/middleware/validation.js` centralizes request validation and pagination helpers.
- `server/services/` contains configuration, uploads, email, caching, and shared infrastructure.

## Security Baseline

- Production configuration fails fast when required secrets and origins are missing.
- JWTs are held in session storage rather than persistent local storage.
- Authentication, actions, and uploads have separate rate limits.
- Request bodies, IDs, URLs, passwords, comments, and contact messages are validated.
- Public responses omit private email fields and unpublished content.
- Uploads enforce MIME allowlists, file-size limits, and magic-byte checks.
- Helmet, CORS, proxy settings, security headers, generic production errors, and readiness checks are configured.

## Operational Requirements

1. Copy `.env.example` to `.env` for Docker or `server/.env.example` to `server/.env` for local API work.
2. Set unique production secrets, a managed MongoDB URI, the deployed frontend origin, and `ALLOWED_ORIGINS`.
3. Configure `PASSWORD_RESET_URL` and SMTP before enabling public password recovery.
4. Configure S3-compatible storage for multiple API instances; local uploads are development-only.
5. Run `cd server; npm.cmd test -- --runInBand` with a disposable MongoDB service in CI.

See `README.md` for setup, API routes, Docker usage, troubleshooting, and launch checks.

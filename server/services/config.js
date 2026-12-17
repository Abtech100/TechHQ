const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

function normalizeStorageEndpoint(value, bucket) {
  if (!value) return undefined;
  const endpoint = String(value).trim().replace(/\/+$/, '');
  if (!bucket) return endpoint;
  const bucketSuffix = `/${encodeURIComponent(bucket)}`;
  return endpoint.endsWith(bucketSuffix) ? endpoint.slice(0, -bucketSuffix.length) : endpoint;
}

const storageBucket = process.env.R2_BUCKET || process.env.AWS_S3_BUCKET;

module.exports = {
  port: process.env.PORT || 5000,
  clientUrl: process.env.CLIENT_URL,
  passwordResetUrl: process.env.PASSWORD_RESET_URL,
  apiUrl: process.env.API_URL,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiry: process.env.JWT_EXPIRY || '30d',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean),
  logLevel: process.env.LOG_LEVEL || 'info',
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
  },
  upload: {
    maxFileSize: Number(process.env.MAX_FILE_SIZE) || 5242880,
    dir: process.env.UPLOAD_DIR || 'uploads/',
  },
  s3: {
    provider: process.env.STORAGE_PROVIDER || 'local',
    bucket: storageBucket,
    region: process.env.R2_REGION || process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'auto',
    accessKeyId: process.env.R2_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.R2_SESSION_TOKEN || process.env.AWS_SESSION_TOKEN,
    endpoint: normalizeStorageEndpoint(process.env.R2_ENDPOINT || process.env.AWS_S3_ENDPOINT, storageBucket),
    forcePathStyle: (process.env.R2_FORCE_PATH_STYLE || process.env.AWS_S3_FORCE_PATH_STYLE) === 'true',
    publicUrlBase: process.env.R2_PUBLIC_URL_BASE || process.env.AWS_S3_PUBLIC_URL_BASE,
    keyPrefix: process.env.R2_KEY_PREFIX || process.env.AWS_S3_KEY_PREFIX || 'uploads',
  },
};

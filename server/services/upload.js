const express = require('express');
const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const multer = require('multer');
const { GetObjectCommand, PutObjectCommand, S3Client } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const config = require('./config.js');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const { publicErrorMessage } = require('../utils/errors');

const router = express.Router();

const s3Config = {
  region: config.s3.region,
  endpoint: config.s3.endpoint || undefined,
  forcePathStyle: config.s3.forcePathStyle || undefined
};

if (config.s3.accessKeyId && config.s3.secretAccessKey) {
  s3Config.credentials = {
    accessKeyId: config.s3.accessKeyId,
    secretAccessKey: config.s3.secretAccessKey,
    ...(config.s3.sessionToken ? { sessionToken: config.s3.sessionToken } : {})
  };
}

const s3 = new S3Client(s3Config);
const uploadRoot = path.resolve(process.cwd(), config.upload.dir || 'uploads');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter: (req, file, cb) => {
    const allowedTypes = file.fieldname === 'image'
      ? ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
      : ['application/pdf'];
    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error(file.fieldname === 'image'
        ? 'Only JPG, PNG, WebP, and GIF image uploads are allowed'
        : 'Only PDF file uploads are allowed');
      error.statusCode = 400;
      return cb(error);
    }
    cb(null, true);
  }
});

function requireBucket() {
  if (!config.s3.bucket) {
    const error = new Error('Object storage bucket is not configured');
    error.statusCode = 500;
    throw error;
  }
}

function publicBaseUrl() {
  if (process.env.NODE_ENV === 'production' && !config.apiUrl) {
    throw new Error('API_URL must be configured in production');
  }
  const configured = config.apiUrl || `http://localhost:${config.port || 5000}/api`;
  return String(configured).replace(/\/api\/?$/i, '').replace(/\/+$/, '');
}

function hasValidSignature(file) {
  const bytes = file.buffer;
  if (file.mimetype === 'image/jpeg') return bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  if (file.mimetype === 'image/png') return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (file.mimetype === 'image/gif') return bytes.subarray(0, 4).toString() === 'GIF8';
  if (file.mimetype === 'image/webp') return bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
  if (file.mimetype === 'application/pdf') return bytes.subarray(0, 5).toString() === '%PDF-';
  return false;
}

function sanitizeName(name = 'file') {
  const ext = path.extname(name).toLowerCase();
  const base = path.basename(name, ext)
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
  return `${base || 'file'}${ext}`;
}

function buildKey(file, folder = 'uploads') {
  const prefix = [config.s3.keyPrefix, folder]
    .filter(Boolean)
    .join('/')
    .replace(/^\/+|\/+$/g, '');
  const id = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  return `${prefix}/${id}-${sanitizeName(file.originalname)}`;
}

function buildLocalName(file) {
  return `${Date.now()}-${crypto.randomBytes(8).toString('hex')}-${sanitizeName(file.originalname)}`;
}

function isProbablyUrl(value) {
  return /^https?:\/\//i.test(String(value || '')) || String(value || '').startsWith('/uploads/');
}

function normalizeKey(value) {
  if (!value || typeof value !== 'string') return '';
  if (!isProbablyUrl(value)) return value.replace(/^\/+/, '');

  try {
    const url = new URL(value, 'http://local');
    const pathname = decodeURIComponent(url.pathname.replace(/^\/+/, '')).replace(/^api\//i, '');
    const pathParts = pathname.split('/');
    if (pathParts[0] === config.s3.bucket) pathParts.shift();
    return pathParts.join('/');
  } catch (error) {
    return '';
  }
}

async function getSignedReadUrl(key, expiresIn = Number(process.env.S3_SIGNED_URL_TTL_SECONDS) || 900) {
  if (String(key || '').startsWith('/uploads/')) {
    return `${publicBaseUrl()}${key}`;
  }
  if (!config.s3.bucket) {
    return `${publicBaseUrl()}/uploads/${encodeURIComponent(path.basename(String(key || ''))).replace(/%2F/gi, '/')}`;
  }
  requireBucket();
  const normalizedKey = normalizeKey(key);
  if (!normalizedKey) return '';
  return getSignedUrl(s3, new GetObjectCommand({
    Bucket: config.s3.bucket,
    Key: normalizedKey,
  }), { expiresIn });
}

async function uploadFileLocally(buffer, filename, mimetype, folder = 'images') {
  const file = { originalname: filename, mimetype };
  const localName = buildLocalName(file);
  const dir = path.join(uploadRoot, folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, localName), buffer);

  const key = `/uploads/${folder}/${localName}`;
  return {
    key,
    url: `${publicBaseUrl()}${key}`,
    bucket: 'local',
    originalName: filename,
    mimetype,
    storage: 'local'
  };
}

async function uploadFileToS3(buffer, filename, mimetype, folder = 'uploads') {
  if (!config.s3.bucket) {
    return uploadFileLocally(buffer, filename, mimetype, folder);
  }
  requireBucket();
  const file = { originalname: filename, mimetype };
  const key = buildKey(file, folder);

  await s3.send(new PutObjectCommand({
    Bucket: config.s3.bucket,
    Key: key,
    Body: buffer,
    ContentType: mimetype,
    CacheControl: 'public, max-age=31536000, immutable',
    ServerSideEncryption: process.env.AWS_S3_SSE || undefined
  }));

  return {
    key,
    url: await getSignedReadUrl(key),
    bucket: config.s3.bucket,
    originalName: filename,
    mimetype
  };
}

async function signFileFields(doc, fields = ['image', 'coverImage', 'fileUrl']) {
  if (!doc) return doc;
  const target = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };

  for (const field of fields) {
    const value = target[field];
    if (!value) continue;
    if (String(value).startsWith('/uploads/')) {
      target[`${field}Key`] = value;
      target[field] = `${publicBaseUrl()}${value}`;
      continue;
    }
    target[`${field}Key`] = isProbablyUrl(value) ? normalizeKey(value) || target[`${field}Key`] : value;
    target[field] = isProbablyUrl(value) ? value : await getSignedReadUrl(value);
  }

  if (target.fileKey && !target.fileUrl) {
    target.fileUrl = await getSignedReadUrl(target.fileKey);
  }

  return target;
}

async function signFileList(items, fields) {
  return Promise.all((items || []).map(item => signFileFields(item, fields)));
}

function sendUploadError(res, err, field = 'message') {
  console.error('Upload error:', err);
  const status = err.statusCode || 500;
  res.status(status).json({ success: false, [field]: publicErrorMessage(err, 'Upload failed') });
}

function imageUpload(fieldName, errorField = 'message', folder = 'images') {
  return [
    verifyToken,
    upload.single(fieldName),
    async (req, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ success: false, [errorField]: 'No file uploaded' });
        }
        if (!hasValidSignature(req.file)) {
          const error = new Error('Uploaded file content does not match its declared type');
          error.statusCode = 400;
          throw error;
        }

        const uploaded = await uploadFileToS3(
          req.file.buffer,
          req.file.originalname,
          req.file.mimetype,
          folder
        );

        res.json({
          success: true,
          url: uploaded.url,
          key: uploaded.key,
          file: uploaded
        });
      } catch (err) {
        sendUploadError(res, err, errorField);
      }
    }
  ];
}

router.post('/upload', ...imageUpload('image', 'message', 'images'));
router.post('/hackathons/upload', ...imageUpload('image', 'error', 'hackathons'));
router.post('/file', verifyAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });
    if (!hasValidSignature(req.file)) return res.status(400).json({ success: false, error: 'Uploaded file content is invalid' });
    const uploaded = await uploadFileToS3(req.file.buffer, req.file.originalname, req.file.mimetype, 'files');
    res.json({ success: true, url: uploaded.url, key: uploaded.key, file: uploaded });
  } catch (err) {
    sendUploadError(res, err, 'error');
  }
});

router.get('/files/signed-url', verifyAdmin, async (req, res) => {
  try {
    const key = req.query.key;
    if (!key) return res.status(400).json({ success: false, message: 'File key is required' });
    res.json({ success: true, key: normalizeKey(key), url: await getSignedReadUrl(key) });
  } catch (err) {
    sendUploadError(res, err);
  }
});

router.post('/files/signed-urls', verifyAdmin, async (req, res) => {
  try {
    const keys = Array.isArray(req.body.keys) ? req.body.keys : [];
    const files = await Promise.all(keys
      .filter(Boolean)
      .map(async key => ({ key: normalizeKey(key), url: await getSignedReadUrl(key) })));
    res.json({ success: true, files });
  } catch (err) {
    sendUploadError(res, err);
  }
});

router.get('/download/*', verifyAdmin, async (req, res) => {
  try {
    const key = req.params[0];
    if (!key) return res.status(400).json({ success: false, message: 'File key is required' });
    res.json({ success: true, key: normalizeKey(key), url: await getSignedReadUrl(key) });
  } catch (err) {
    sendUploadError(res, err);
  }
});

router.upload = upload;
router.uploadFileToS3 = uploadFileToS3;
router.hasValidSignature = hasValidSignature;
router.getSignedReadUrl = getSignedReadUrl;
router.signFileFields = signFileFields;
router.signFileList = signFileList;

module.exports = router;

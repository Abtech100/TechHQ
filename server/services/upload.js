const express = require('express');
const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const multer = require('multer');
const AWS = require('aws-sdk');
const config = require('./config.js');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

const s3Config = {
  region: config.s3.region,
  signatureVersion: 'v4'
};

if (config.s3.accessKeyId && config.s3.secretAccessKey) {
  s3Config.accessKeyId = config.s3.accessKeyId;
  s3Config.secretAccessKey = config.s3.secretAccessKey;
}
if (config.s3.endpoint) s3Config.endpoint = config.s3.endpoint;
if (config.s3.forcePathStyle) s3Config.s3ForcePathStyle = true;

const s3 = new AWS.S3(s3Config);
const uploadRoot = path.resolve(process.cwd(), config.upload.dir || 'uploads');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'image') {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!allowedTypes.includes(file.mimetype)) {
        return cb(new Error('Only JPG, PNG, WebP, and GIF image uploads are allowed'));
      }
    }
    cb(null, true);
  }
});

function requireBucket() {
  if (!config.s3.bucket) {
    const error = new Error('AWS_S3_BUCKET is not configured');
    error.statusCode = 500;
    throw error;
  }
}

function publicBaseUrl() {
  const configured = config.apiUrl || `http://localhost:${config.port || 5000}/api`;
  return String(configured).replace(/\/api\/?$/, '').replace(/\/+$/, '');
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
    const pathname = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
    const pathParts = pathname.split('/');
    if (pathParts[0] === config.s3.bucket) pathParts.shift();
    return pathParts.join('/');
  } catch (error) {
    return '';
  }
}

function getSignedReadUrl(key, expiresIn = Number(process.env.S3_SIGNED_URL_TTL_SECONDS) || 900) {
  if (String(key || '').startsWith('/uploads/')) {
    return `${publicBaseUrl()}${key}`;
  }
  if (!config.s3.bucket) {
    return `${publicBaseUrl()}/uploads/${encodeURIComponent(path.basename(String(key || ''))).replace(/%2F/gi, '/')}`;
  }
  requireBucket();
  const normalizedKey = normalizeKey(key);
  if (!normalizedKey) return '';
  return s3.getSignedUrl('getObject', {
    Bucket: config.s3.bucket,
    Key: normalizedKey,
    Expires: expiresIn
  });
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

  const putReq = s3.putObject({
    Bucket: config.s3.bucket,
    Key: key,
    Body: buffer,
    ContentType: mimetype,
    CacheControl: 'public, max-age=31536000, immutable',
    ServerSideEncryption: process.env.AWS_S3_SSE || undefined
  });
  // Support both AWS SDK v2 (request.promise()) and v3 / promise-returning APIs
  if (typeof putReq.promise === 'function') {
    await putReq.promise();
  } else {
    await putReq;
  }

  return {
    key,
    url: getSignedReadUrl(key),
    bucket: config.s3.bucket,
    originalName: filename,
    mimetype
  };
}

function signFileFields(doc, fields = ['image', 'coverImage', 'fileUrl']) {
  if (!doc) return doc;
  const target = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };

  fields.forEach(field => {
    const value = target[field];
    if (!value) return;
    if (String(value).startsWith('/uploads/')) {
      target[`${field}Key`] = value;
      target[field] = `${publicBaseUrl()}${value}`;
      return;
    }
    target[`${field}Key`] = isProbablyUrl(value) ? normalizeKey(value) || target[`${field}Key`] : value;
    target[field] = isProbablyUrl(value) ? value : getSignedReadUrl(value);
  });

  if (target.fileKey && !target.fileUrl) {
    target.fileUrl = getSignedReadUrl(target.fileKey);
  }

  return target;
}

function signFileList(items, fields) {
  return (items || []).map(item => signFileFields(item, fields));
}

function sendUploadError(res, err, field = 'message') {
  console.error('Upload error:', err);
  const status = err.statusCode || 500;
  res.status(status).json({ success: false, [field]: err.message || 'Upload failed' });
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
router.post('/file', ...imageUpload('file', 'error', 'files'));

router.get('/files/signed-url', verifyToken, (req, res) => {
  try {
    const key = req.query.key;
    if (!key) return res.status(400).json({ success: false, message: 'File key is required' });
    res.json({ success: true, key: normalizeKey(key), url: getSignedReadUrl(key) });
  } catch (err) {
    sendUploadError(res, err);
  }
});

router.post('/files/signed-urls', verifyToken, (req, res) => {
  try {
    const keys = Array.isArray(req.body.keys) ? req.body.keys : [];
    const files = keys
      .filter(Boolean)
      .map(key => ({ key: normalizeKey(key), url: getSignedReadUrl(key) }));
    res.json({ success: true, files });
  } catch (err) {
    sendUploadError(res, err);
  }
});

router.get('/download/*', verifyToken, (req, res) => {
  try {
    const key = req.params[0];
    if (!key) return res.status(400).json({ success: false, message: 'File key is required' });
    res.json({ success: true, key: normalizeKey(key), url: getSignedReadUrl(key) });
  } catch (err) {
    sendUploadError(res, err);
  }
});

router.upload = upload;
router.uploadFileToS3 = uploadFileToS3;
router.getSignedReadUrl = getSignedReadUrl;
router.signFileFields = signFileFields;
router.signFileList = signFileList;

module.exports = router;

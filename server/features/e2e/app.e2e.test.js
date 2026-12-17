const { TextDecoder, TextEncoder } = require('util');

global.TextDecoder = global.TextDecoder || TextDecoder;
global.TextEncoder = global.TextEncoder || TextEncoder;

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-for-e2e';
process.env.AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'techhq-test-bucket';
process.env.AWS_REGION = process.env.AWS_REGION || 'us-east-1';

jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({
    send: jest.fn().mockResolvedValue({})
  })),
  GetObjectCommand: jest.fn().mockImplementation(input => input),
  PutObjectCommand: jest.fn().mockImplementation(input => input)
}));

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn(async (client, command) => `https://cdn.test/${command.Key}`)
}));

const mongoose = require('mongoose');
const net = require('net');
const request = require('supertest');
const app = require('../../server');
const User = require('../auth/auth.model');
const Admin = require('../../models/admin');
const Post = require('../posts/posts.model');
const Comment = require('../comments/comments.model');
const Scholarship = require('../../models/Scholarship');
const Hackathon = require('../../models/Hackathon');
const Setting = require('../../models/Setting');
const AuditLog = require('../../models/AuditLog');
const { generateTotp } = require('../../utils/mfa');

jest.setTimeout(30000);

const mongoUri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/techhq_e2e';
const canUseDatabase = /(?:test|e2e)/i.test(mongoUri);

function canReachMongo(uri) {
  return new Promise(resolve => {
    const parsed = new URL(uri);
    const socket = net.createConnection({
      host: parsed.hostname,
      port: Number(parsed.port || 27017),
      timeout: 1000
    });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => resolve(false));
  });
}

describe('TechHQ end-to-end API flows', () => {
  let dbReady = false;
  let userToken;
  let adminToken;
  let userId;
  let postId;
  let scholarshipId;
  let hackathonId;
  const adminSecret = 'JBSWY3DPEHPK3PXP';

  beforeAll(async () => {
    if (!canUseDatabase) return;
    try {
      if (!(await canReachMongo(mongoUri))) {
        console.warn(`Skipping E2E API tests because MongoDB is unavailable at ${mongoUri}`);
        return;
      }
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });
      await mongoose.connection.db.dropDatabase();
      await Admin.create({
        name: 'E2E Admin',
        email: 'admin-e2e@example.com',
        password: 'AdminPass123',
        role: 'admin',
        mfaEnabled: true,
        mfaSecret: adminSecret
      });
      dbReady = true;
    } catch (error) {
      dbReady = false;
      console.warn(`Skipping E2E API tests because MongoDB is unavailable: ${error.message}`);
    }
  });

  afterAll(async () => {
    if (dbReady) await mongoose.connection.db.dropDatabase();
    if (mongoose.connection.readyState) await mongoose.connection.close();
  });

  test('user registration and login', async () => {
    if (!dbReady) return;

    const register = await request(app)
      .post('/api/auth/register')
      .send({ name: 'E2E User', email: 'user-e2e@example.com', password: 'UserPass123' })
      .expect(201);

    expect(register.body.data.token).toBeTruthy();
    userId = register.body.data.user._id;

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user-e2e@example.com', password: 'UserPass123' })
      .expect(200);

    userToken = login.body.data.token;
    expect(userToken).toBeTruthy();
  });

  test('admin MFA login', async () => {
    if (!dbReady) return;

    const res = await request(app)
      .post('/api/auth/admin/login')
      .send({
        email: 'admin-e2e@example.com',
        password: 'AdminPass123',
        mfaCode: generateTotp(adminSecret)
      })
      .expect(200);

    adminToken = res.body.data.token;
    expect(adminToken).toBeTruthy();
  });

  test('hero settings and image upload flow', async () => {
    if (!dbReady) return;

    const upload = await request(app)
      .post('/api/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', Buffer.from([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
        0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x06, 0x00, 0x00, 0x00
      ]), {
        filename: 'hero.png',
        contentType: 'image/png'
      })
      .expect(200);

    expect(upload.body.key).toMatch(/images\/.*hero\.png$/);

    await request(app)
      .post('/api/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        heroTitleLine1: 'Test Hero',
        heroTitleLine2: 'Built For Scale',
        heroSubtitle: 'E2E configurable homepage copy.',
        heroBackgroundImage: upload.body.key,
        seoTitle: 'TechHQ E2E'
      })
      .expect(200);

    const publicSettings = await request(app)
      .get('/api/settings/public')
      .expect(200);

    expect(publicSettings.body.data.settings.heroTitleLine1).toBe('Test Hero');
    expect(publicSettings.body.data.settings.heroBackgroundImage).toContain('https://cdn.test/');
    expect(await Setting.countDocuments()).toBeGreaterThanOrEqual(5);
    expect(await AuditLog.countDocuments({ action: 'settings.update' })).toBe(1);
  });

  test('posts, comments, scholarships, and hackathons CRUD/click flows', async () => {
    if (!dbReady) return;

    const createdPost = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'E2E Post Title',
        content: 'This is a complete end-to-end post body.',
        category: 'news',
        tags: ['e2e', 'testing']
      })
      .expect(201);

    postId = createdPost.body.data.post._id;

    const initialViews = createdPost.body.data.post.views || 0;
    const viewedPost = await request(app)
      .get(`/api/posts/${postId}`)
      .expect(200);

    expect(viewedPost.body.data.post.views).toBe(initialViews + 1);

    const likedPost = await request(app)
      .post(`/api/posts/${postId}/like`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(likedPost.body.data.liked).toBe(true);
    expect(likedPost.body.data.likesCount).toBe(1);

    const unlikedPost = await request(app)
      .post(`/api/posts/${postId}/like`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(unlikedPost.body.data.liked).toBe(false);
    expect(unlikedPost.body.data.likesCount).toBe(0);

    await request(app)
      .put(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'E2E Updated Post',
        content: 'This updated post body still has enough content.',
        category: 'learning',
        tags: ['e2e', 'updated']
      })
      .expect(200);

    const comment = await request(app)
      .post('/api/comments')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ post: postId, content: 'E2E comment content' })
      .expect(201);

    expect(comment.body.data.comment.post).toBe(postId);

    const publicComments = await request(app)
      .get(`/api/comments/post/${postId}`)
      .expect(200);

    expect(publicComments.body.data.comments).toHaveLength(1);

    const expiredPost = await Post.findById(postId);
    expiredPost.createdAt = new Date(Date.now() - (15 * 60 * 1000) - 1000);
    await expiredPost.save({ timestamps: false });

    await request(app)
      .put(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Expired Edit Attempt',
        content: 'This edit should be rejected after the allowed window.',
        category: 'news',
        tags: ['e2e']
      })
      .expect(403);

    const scholarship = await request(app)
      .post('/api/scholarships')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'E2E Scholarship',
        org: 'TechHQ Foundation',
        description: 'Funding for builders.',
        deadline: new Date(Date.now() + 86400000).toISOString(),
        amount: 5000,
        link: 'https://example.com/scholarship'
      })
      .expect(201);

    scholarshipId = scholarship.body.data.scholarship._id;

    await request(app).post(`/api/scholarships/${scholarshipId}/click`).expect(200);

    const hackathon = await request(app)
      .post('/api/hackathons')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'E2E Hackathon',
        org: 'TechHQ Labs',
        description: 'Build and ship.',
        deadline: new Date(Date.now() + 86400000).toISOString(),
        prize: 10000,
        tracks: ['AI'],
        link: 'https://example.com/hackathon'
      })
      .expect(201);

    hackathonId = hackathon.body.data.hackathon._id;

    await request(app).post(`/api/hackathons/${hackathonId}/click`).expect(200);

    await request(app)
      .delete(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(await Comment.countDocuments({ post: postId })).toBe(0);
  });

  test('admin analytics dashboard data', async () => {
    if (!dbReady) return;

    await Post.create({
      title: 'Analytics Seed Post',
      content: 'Analytics post content with enough characters.',
      category: 'news',
      author: userId,
      views: 120,
      likesCount: 8,
      commentsCount: 2
    });

    const analytics = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(analytics.body.data.traffic.totalViews).toBeGreaterThanOrEqual(120);
    expect(analytics.body.data.clicks.outboundClicks).toBeGreaterThanOrEqual(2);
    expect(analytics.body.data.contentPerformance.topPosts.length).toBeGreaterThan(0);
    expect(analytics.body.data.conversions.listingInventory).toBeGreaterThanOrEqual(2);

    const scholarship = await Scholarship.findById(scholarshipId);
    const hackathon = await Hackathon.findById(hackathonId);
    expect(scholarship.clicks).toBe(1);
    expect(hackathon.clicks).toBe(1);
  });
});

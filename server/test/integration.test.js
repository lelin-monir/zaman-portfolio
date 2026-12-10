import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import argon2 from 'argon2';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;
let app;
let models;
let adminCookie;

const ADMIN = { email: 'admin@test.dev', password: 'correct-horse-battery-staple' };

before(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = mongod.getUri('portfolio-test');
  process.env.JWT_SECRET = 'test-secret-value-that-is-at-least-32-characters';
  process.env.CLIENT_URL = 'http://localhost:5173';

  const { createApp } = await import('../src/app.js');
  const { connectDb, disconnectDb } = await import('../src/config/db.js');
  app = createApp();
  await connectDb();

  models = {
    Project: (await import('../src/models/Project.js')).Project,
    AdminUser: (await import('../src/models/AdminUser.js')).AdminUser,
    ContactMessage: (await import('../src/models/ContactMessage.js')).ContactMessage,
  };

  await models.AdminUser.create({
    name: 'Test Admin',
    email: ADMIN.email,
    passwordHash: await argon2.hash(ADMIN.password),
    role: 'admin',
    isActive: true,
  });

  await models.Project.create([
    {
      title: 'Published Project',
      slug: 'published-project',
      shortDescription: 'Visible to everyone',
      status: 'published',
      publishedAt: new Date(),
    },
    {
      title: 'Draft Project',
      slug: 'draft-project',
      shortDescription: 'Must never be public',
      status: 'draft',
    },
  ]);
});

after(async () => {
  const { disconnectDb } = await import('../src/config/db.js');
  await disconnectDb();
  await mongod?.stop();
});

test('health endpoint reports connected db', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
});

test('public project list only returns published projects', async () => {
  const res = await request(app).get('/api/public/projects');
  assert.equal(res.status, 200);
  const slugs = res.body.data.map((p) => p.slug);
  assert.deepEqual(slugs, ['published-project']);
});

test('public project detail 404s for drafts and returns published', async () => {
  const draft = await request(app).get('/api/public/projects/draft-project');
  assert.equal(draft.status, 404);

  const pub = await request(app).get('/api/public/projects/published-project');
  assert.equal(pub.status, 200);
  assert.equal(pub.body.data.slug, 'published-project');
});

test('contact form accepts a valid message and rejects invalid input', async () => {
  const ok = await request(app)
    .post('/api/public/contact')
    .send({ name: 'Jane Doe', email: 'jane@example.com', subject: 'Hi', message: 'Hello, this is a test message.' });
  assert.equal(ok.status, 201);
  assert.equal(await models.ContactMessage.countDocuments({ email: 'jane@example.com' }), 1);

  const bad = await request(app)
    .post('/api/public/contact')
    .send({ name: 'J', email: 'not-an-email', message: 'short' });
  assert.equal(bad.status, 400);
});

test('contact form rejects mutating requests from untrusted origins', async () => {
  const res = await request(app)
    .post('/api/public/contact')
    .set('Origin', 'https://evil.example')
    .send({ name: 'Jane Doe', email: 'jane@example.com', message: 'Hello, this is a test message.' });
  assert.equal(res.status, 403);
});

test('login rejects wrong password and accepts correct credentials', async () => {
  const wrong = await request(app)
    .post('/api/auth/login')
    .send({ email: ADMIN.email, password: 'wrong-password' });
  assert.equal(wrong.status, 401);

  const ok = await request(app)
    .post('/api/auth/login')
    .send({ email: ADMIN.email, password: ADMIN.password });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data.user.email, ADMIN.email);
  adminCookie = ok.headers['set-cookie']?.join('; ').split(';')[0];
  assert.ok(adminCookie, 'expected an auth cookie');
});

test('admin routes require auth and see drafts once authenticated', async () => {
  const anon = await request(app).get('/api/admin/projects');
  assert.equal(anon.status, 401);

  const authed = await request(app).get('/api/admin/projects').set('Cookie', adminCookie);
  assert.equal(authed.status, 200);
  const slugs = authed.body.data.map((p) => p.slug).sort();
  assert.deepEqual(slugs, ['draft-project', 'published-project']);
});

test('admin CRUD validates payloads', async () => {
  const bad = await request(app)
    .post('/api/admin/skills')
    .set('Cookie', adminCookie)
    .send({ name: 123, category: 'Development' });
  assert.equal(bad.status, 400);

  const missing = await request(app)
    .post('/api/admin/skills')
    .set('Cookie', adminCookie)
    .send({ category: 'Development' });
  assert.equal(missing.status, 400);

  const ok = await request(app)
    .post('/api/admin/skills')
    .set('Cookie', adminCookie)
    .send({ name: 'TypeScript', category: 'Development', isVisible: true, sortOrder: 1 });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.data.name, 'TypeScript');
});

test('me endpoint returns the logged-in admin', async () => {
  const res = await request(app).get('/api/auth/me').set('Cookie', adminCookie);
  assert.equal(res.status, 200);
  assert.equal(res.body.data.user.email, ADMIN.email);
  assert.equal(res.body.data.user.passwordHash, undefined);
});

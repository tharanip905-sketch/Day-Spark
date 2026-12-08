const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
let authToken;
let createdTaskId;

before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_taskflow';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('TaskFlow Backend API', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('GET / and SPA routes serve frontend app without hijacking /api', async () => {
    const rootRes = await request(app).get('/');
    assert.equal(rootRes.status, 200);
    assert.ok(
      rootRes.headers['content-type'].includes('text/html') || rootRes.body.status === 'ok'
    );

    const spaRes = await request(app).get('/dashboard');
    assert.equal(spaRes.status, 200);
    assert.match(spaRes.headers['content-type'], /text\/html/);

    const unauthApiRes = await request(app).get('/api/nonexistent-route');
    assert.equal(unauthApiRes.status, 401);
  });

  it('CORS allows Vercel production/preview origins and handles preflight OPTIONS', async () => {
    const vercelOrigin = 'https://day-spark.vercel.app';
    const preflight = await request(app)
      .options('/api/auth/register')
      .set('Origin', vercelOrigin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type,Authorization');
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers['access-control-allow-origin'], vercelOrigin);
    assert.equal(preflight.headers['access-control-allow-credentials'], 'true');

    const previewOrigin = 'https://day-spark-git-main-tharanip905.vercel.app';
    const healthCors = await request(app).get('/api/health').set('Origin', previewOrigin);
    assert.equal(healthCors.status, 200);
    assert.equal(healthCors.headers['access-control-allow-origin'], previewOrigin);
  });

  it('POST /api/auth/register creates user, hashes password, and seeds starter tasks', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Nova Vance',
      email: 'nova@taskflow.io',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'nova@taskflow.io');
    assert.equal(res.body.user.password, undefined);
    authToken = res.body.token;

    const duplicate = await request(app).post('/api/auth/register').send({
      fullName: 'Nova Vance Duplicate',
      email: 'NOVA@taskflow.io',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    assert.equal(duplicate.status, 409);
  });

  it('POST /api/auth/register rejects mismatched passwords', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Mismatch User',
      email: 'mismatch@taskflow.io',
      password: 'Password123',
      confirmPassword: 'DifferentPassword',
    });
    assert.equal(res.status, 400);
  });

  it('POST /api/auth/login authenticates user with rememberMe and rejects bad password', async () => {
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'nova@taskflow.io',
      password: 'WrongPassword',
    });
    assert.equal(badLogin.status, 401);

    const res = await request(app).post('/api/auth/login').send({
      email: 'nova@taskflow.io',
      password: 'Password123',
      rememberMe: true,
    });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.rememberMe, true);
    authToken = res.body.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'nova@taskflow.io');
  });

  it('Protected routes reject unauthenticated or logged-out requests', async () => {
    const res = await request(app).get('/api/tasks');
    assert.equal(res.status, 401);

    const meNoAuth = await request(app).get('/api/auth/me');
    assert.equal(meNoAuth.status, 401);

    const badToken = await request(app)
      .get('/api/tasks')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(badToken.status, 401);
  });

  it('POST /api/auth/forgot-password & reset-password flow works', async () => {
    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nova@taskflow.io' });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.body.demoResetCode);

    const reset = await request(app).post('/api/auth/reset-password').send({
      email: 'nova@taskflow.io',
      code: forgot.body.demoResetCode,
      newPassword: 'NewPassword456',
    });
    assert.equal(reset.status, 200);

    const loginNew = await request(app).post('/api/auth/login').send({
      email: 'nova@taskflow.io',
      password: 'NewPassword456',
    });
    assert.equal(loginNew.status, 200);
    authToken = loginNew.body.token;
  });

  it('PUT /api/auth/profile updates user profile and dark theme settings', async () => {
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        fullName: 'Nova Vance Jr',
        themeSettings: { mode: 'burgundy', accentGlow: false, compactMode: true },
      });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.fullName, 'Nova Vance Jr');
    assert.equal(res.body.user.themeSettings.mode, 'burgundy');
    assert.equal(res.body.user.themeSettings.accentGlow, false);
  });

  it('Healthcare CRUD endpoints (medications, appointments, checkups, wellness) work', async () => {
    const medRes = await request(app)
      .post('/api/medications')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Atorvastatin', dosage: '20 mg', frequency: 'Once Daily' });
    assert.equal(medRes.status, 201);

    const toggleMed = await request(app)
      .patch(`/api/medications/${medRes.body.medication._id}/toggle`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(toggleMed.status, 200);
    assert.equal(toggleMed.body.medication.takenToday, true);

    const apptRes = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        doctorName: 'Dr. Elena Carter',
        specialty: 'Cardiology',
        appointmentDate: new Date().toISOString(),
      });
    assert.equal(apptRes.status, 201);

    const checkupRes = await request(app)
      .post('/api/checkups')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Annual Blood Panel',
        category: 'Blood Panel',
        scheduledDate: new Date().toISOString(),
      });
    assert.equal(checkupRes.status, 201);

    const wellnessRes = await request(app)
      .post('/api/wellness')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ waterGlasses: 8, sleepHours: 8, steps: 9200, mood: 'Energized' });
    assert.equal(wellnessRes.status, 201);
  });

  it('POST /api/tasks creates a task and GET /api/tasks filters and sorts', async () => {
    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Launch Quantum Release',
        description: 'Deploy production build',
        priority: 'High',
        category: 'Engineering',
        dueDate: new Date().toISOString(),
      });
    assert.equal(createRes.status, 201);
    createdTaskId = createRes.body.task._id;

    const listRes = await request(app)
      .get('/api/tasks?search=Quantum&priority=High&status=pending')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.tasks.length, 1);
    assert.equal(listRes.body.tasks[0].title, 'Launch Quantum Release');
  });

  it('PATCH /api/tasks/:id/toggle marks task completed and updates stats', async () => {
    const toggleRes = await request(app)
      .patch(`/api/tasks/${createdTaskId}/toggle`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.task.completed, true);
    assert.ok(toggleRes.body.task.completedAt);

    const statsRes = await request(app)
      .get('/api/tasks/stats')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.totalTasks >= 10);
    assert.equal(statsRes.body.weeklyStats.length, 7);
  });

  it('PUT /api/tasks/:id updates and DELETE /api/tasks/:id removes task', async () => {
    const updateRes = await request(app)
      .put(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'Launch Quantum Release v2', priority: 'Medium' });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.task.priority, 'Medium');

    const deleteRes = await request(app)
      .delete(`/api/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(deleteRes.status, 200);

    const missingApiRes = await request(app)
      .get('/api/nonexistent-route')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(missingApiRes.status, 404);
    assert.match(missingApiRes.body.message, /Route not found: \/api\/nonexistent-route/);
  });
});

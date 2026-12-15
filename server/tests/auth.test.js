const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');

describe('Authentication & Authorization API', () => {
  const validStudent = {
    name: 'Aarav Sharma',
    email: 'aarav@college.edu',
    password: 'Password123',
    college: 'NIT Delhi',
    branch: 'Computer Science & Engineering',
    semester: 5,
  };

  test('registers a new student and prevents privilege escalation', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validStudent, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(validStudent.email);
    expect(res.body.data.user.role).toBe('student');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  test('rejects duplicate email registration', async () => {
    await request(app).post('/api/auth/register').send(validStudent);
    const res = await request(app).post('/api/auth/register').send(validStudent);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('rejects invalid login credentials', async () => {
    await request(app).post('/api/auth/register').send(validStudent);
    const res = await request(app).post('/api/auth/login').send({
      email: validStudent.email,
      password: 'WrongPassword1',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('allows protected route access with cookie and blocks after logout', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(validStudent);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(validStudent.email);

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const afterLogout = await agent.get('/api/auth/me');
    expect(afterLogout.status).toBe(401);
  });

  test('enforces admin authorization on admin routes', async () => {
    const studentAgent = request.agent(app);
    await studentAgent.post('/api/auth/register').send(validStudent);

    const forbidden = await studentAgent.get('/api/admin/dashboard');
    expect(forbidden.status).toBe(403);

    await User.create({
      name: 'Admin User',
      email: 'admin@eduvault.edu',
      password: 'AdminPassword1',
      college: 'EduVault',
      branch: 'Administration',
      semester: 1,
      role: 'admin',
    });

    const adminAgent = request.agent(app);
    await adminAgent.post('/api/auth/login').send({
      email: 'admin@eduvault.edu',
      password: 'AdminPassword1',
    });

    const adminDash = await adminAgent.get('/api/admin/dashboard');
    expect(adminDash.status).toBe(200);
    expect(adminDash.body.data.stats.totalStudents).toBe(1);
  });
});

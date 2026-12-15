const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');

const setupApprovedResource = async () => {
  const uploader = request.agent(app);
  await uploader.post('/api/auth/register').send({
    name: 'Uploader Student',
    email: 'uploader@college.edu',
    password: 'Password123',
    college: 'DTU',
    branch: 'Computer Science & Engineering',
    semester: 6,
  });

  const reviewer = request.agent(app);
  await reviewer.post('/api/auth/register').send({
    name: 'Reviewer Student',
    email: 'reviewer@college.edu',
    password: 'Password123',
    college: 'NSUT',
    branch: 'Computer Science & Engineering',
    semester: 6,
  });

  await User.create({
    name: 'Admin',
    email: 'admin@eduvault.edu',
    password: 'AdminPassword1',
    college: 'EduVault',
    branch: 'Admin',
    semester: 1,
    role: 'admin',
  });

  const admin = request.agent(app);
  await admin.post('/api/auth/login').send({
    email: 'admin@eduvault.edu',
    password: 'AdminPassword1',
  });

  const uploadRes = await uploader
    .post('/api/resources')
    .field('title', 'Computer Networks PYQ 2024')
    .field('description', 'Solved previous year question paper for Computer Networks.')
    .field('subject', 'Computer Networks')
    .field('branch', 'Computer Science & Engineering')
    .field('semester', '6')
    .field('category', 'Question Papers')
    .field('academicYear', '2024-25')
    .attach('file', Buffer.from('%PDF-1.4\n%EOF'), {
      filename: 'cn-pyq.pdf',
      contentType: 'application/pdf',
    });

  const resourceId = uploadRes.body.data.resource._id;
  await admin.patch(`/api/admin/resources/${resourceId}/approve`);

  return { uploader, reviewer, admin, resourceId };
};

describe('Bookmarks, Reviews, Reports & Admin User Management', () => {
  test('bookmarks: add, prevent duplicates, list, and remove', async () => {
    const { reviewer, resourceId } = await setupApprovedResource();

    const addRes = await reviewer.post(`/api/bookmarks/${resourceId}`);
    expect(addRes.status).toBe(201);

    const dupRes = await reviewer.post(`/api/bookmarks/${resourceId}`);
    expect(dupRes.status).toBe(409);

    const listRes = await reviewer.get('/api/bookmarks');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.bookmarks).toHaveLength(1);

    const delRes = await reviewer.delete(`/api/bookmarks/${resourceId}`);
    expect(delRes.status).toBe(200);

    const emptyRes = await reviewer.get('/api/bookmarks');
    expect(emptyRes.body.data.bookmarks).toHaveLength(0);
  });

  test('reviews: create, prevent duplicates, validate rating, update, and delete', async () => {
    const { reviewer, resourceId } = await setupApprovedResource();

    const invalidRating = await reviewer
      .post(`/api/resources/${resourceId}/reviews`)
      .send({ rating: 6, comment: 'Too high rating' });
    expect(invalidRating.status).toBe(400);

    const createRes = await reviewer
      .post(`/api/resources/${resourceId}/reviews`)
      .send({ rating: 5, comment: 'Super clear answers and diagrams!' });
    expect(createRes.status).toBe(201);
    const reviewId = createRes.body.data.review._id;

    const dupReview = await reviewer
      .post(`/api/resources/${resourceId}/reviews`)
      .send({ rating: 4, comment: 'Trying duplicate review' });
    expect(dupReview.status).toBe(409);

    let resourceRes = await request(app).get(`/api/resources/${resourceId}`);
    expect(resourceRes.body.data.resource.averageRating).toBe(5);
    expect(resourceRes.body.data.resource.reviewCount).toBe(1);

    const updateRes = await reviewer
      .put(`/api/reviews/${reviewId}`)
      .send({ rating: 3, comment: 'Updated rating after checking section B.' });
    expect(updateRes.status).toBe(200);

    resourceRes = await request(app).get(`/api/resources/${resourceId}`);
    expect(resourceRes.body.data.resource.averageRating).toBe(3);

    const delRes = await reviewer.delete(`/api/reviews/${reviewId}`);
    expect(delRes.status).toBe(200);

    resourceRes = await request(app).get(`/api/resources/${resourceId}`);
    expect(resourceRes.body.data.resource.averageRating).toBe(0);
    expect(resourceRes.body.data.resource.reviewCount).toBe(0);
  });

  test('reports & user management: submit report, resolve report, disable student account', async () => {
    const { reviewer, admin, resourceId } = await setupApprovedResource();

    const reportRes = await reviewer.post('/api/reports').send({
      resourceId,
      reason: 'Incorrect / Outdated Material',
      description: 'Question 4 solution has a typo in the subnet mask.',
    });
    expect(reportRes.status).toBe(201);
    const reportId = reportRes.body.data.report._id;

    const adminReports = await admin.get('/api/admin/reports');
    expect(adminReports.status).toBe(200);
    expect(adminReports.body.data.reports).toHaveLength(1);

    const resolveRes = await admin.patch(`/api/admin/reports/${reportId}`).send({
      status: 'RESOLVED',
      resolutionNote: 'Notified uploader to submit corrected PDF.',
    });
    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.data.report.status).toBe('RESOLVED');

    // Disable reviewer account
    const usersRes = await admin.get('/api/admin/users').query({ search: 'Reviewer' });
    const reviewerId = usersRes.body.data.users[0]._id;

    const disableRes = await admin
      .patch(`/api/admin/users/${reviewerId}/status`)
      .send({ isActive: false });
    expect(disableRes.status).toBe(200);
    expect(disableRes.body.data.user.isActive).toBe(false);

    const blockedAccess = await reviewer.get('/api/auth/me');
    expect(blockedAccess.status).toBe(403);
  });
});

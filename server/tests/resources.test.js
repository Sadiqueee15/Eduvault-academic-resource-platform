const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');

const createAgents = async () => {
  const studentAgent = request.agent(app);
  await studentAgent.post('/api/auth/register').send({
    name: 'Priya Patel',
    email: 'priya@college.edu',
    password: 'Password123',
    college: 'IIT Bombay',
    branch: 'Computer Science & Engineering',
    semester: 4,
  });

  const peerAgent = request.agent(app);
  await peerAgent.post('/api/auth/register').send({
    name: 'Rohan Verma',
    email: 'rohan@college.edu',
    password: 'Password123',
    college: 'NIT Trichy',
    branch: 'Information Technology',
    semester: 4,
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

  const adminAgent = request.agent(app);
  await adminAgent.post('/api/auth/login').send({
    email: 'admin@eduvault.edu',
    password: 'AdminPassword1',
  });

  return { studentAgent, peerAgent, adminAgent };
};

describe('Resources, Upload, Moderation, Search, Filter & Download API', () => {
  const validPdfBuffer = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n');

  test('uploads valid PDF as PENDING, hides from public, and publishes after admin approval', async () => {
    const { studentAgent, peerAgent, adminAgent } = await createAgents();

    const uploadRes = await studentAgent
      .post('/api/resources')
      .field('title', 'Operating Systems Unit 1 Notes')
      .field('description', 'Complete lecture notes covering processes, threads, and scheduling.')
      .field('subject', 'Operating Systems')
      .field('branch', 'Computer Science & Engineering')
      .field('semester', '4')
      .field('category', 'Lecture Notes')
      .field('academicYear', '2025-26')
      .field('tags', 'os,scheduling,threads')
      .attach('file', validPdfBuffer, {
        filename: 'os-unit1.pdf',
        contentType: 'application/pdf',
      });

    expect(uploadRes.status).toBe(201);
    const resourceId = uploadRes.body.data.resource._id;
    expect(uploadRes.body.data.resource.status).toBe('PENDING');

    // Public library must not expose PENDING resources
    const publicList = await request(app).get('/api/resources');
    expect(publicList.status).toBe(200);
    expect(publicList.body.data.resources).toHaveLength(0);

    // Non-owner cannot download PENDING resource
    const blockedDownload = await peerAgent.post(`/api/resources/${resourceId}/download`);
    expect(blockedDownload.status).toBe(403);

    // Admin approves resource
    const approveRes = await adminAgent.patch(`/api/admin/resources/${resourceId}/approve`);
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.resource.status).toBe('APPROVED');

    // Search & filter in public library
    const searchRes = await request(app).get('/api/resources').query({
      search: 'scheduling',
      semester: 4,
      resourceType: 'PDF',
    });
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.resources).toHaveLength(1);
    expect(searchRes.body.data.resources[0]._id).toBe(resourceId);

    // Peer downloads approved resource
    const downloadRes = await peerAgent.post(`/api/resources/${resourceId}/download`);
    expect(downloadRes.status).toBe(200);
    expect(downloadRes.headers['content-disposition']).toContain('os-unit1.pdf');

    // Verify download history & download count
    const historyRes = await peerAgent.get('/api/users/download-history');
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.data.downloads).toHaveLength(1);

    const detailRes = await request(app).get(`/api/resources/${resourceId}`);
    expect(detailRes.body.data.resource.downloadCount).toBe(1);
  });

  test('rejects invalid file types and mismatched magic bytes', async () => {
    const { studentAgent } = await createAgents();

    const exeRes = await studentAgent
      .post('/api/resources')
      .field('title', 'Invalid Executable')
      .field('description', 'This should fail file validation cleanly.')
      .field('subject', 'Security')
      .field('branch', 'Computer Science & Engineering')
      .field('semester', '5')
      .field('category', 'Lecture Notes')
      .field('academicYear', '2025-26')
      .attach('file', Buffer.from('MZ_NOT_ALLOWED'), {
        filename: 'malware.exe',
        contentType: 'application/octet-stream',
      });

    expect(exeRes.status).toBe(400);

    const spoofedPdf = await studentAgent
      .post('/api/resources')
      .field('title', 'Spoofed PDF File')
      .field('description', 'Text file renamed to .pdf should fail magic byte check.')
      .field('subject', 'Security')
      .field('branch', 'Computer Science & Engineering')
      .field('semester', '5')
      .field('category', 'Lecture Notes')
      .field('academicYear', '2025-26')
      .attach('file', Buffer.from('plain text masquerading as pdf'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });

    expect(spoofedPdf.status).toBe(400);
  });

  test('admin rejects resource with reason visible to uploader in my-uploads', async () => {
    const { studentAgent, adminAgent } = await createAgents();

    const uploadRes = await studentAgent
      .post('/api/resources')
      .field('title', 'Blurry Scan Notes')
      .field('description', 'Handwritten notes scan for DBMS unit 2.')
      .field('subject', 'DBMS')
      .field('branch', 'Computer Science & Engineering')
      .field('semester', '4')
      .field('category', 'Subject Notes')
      .field('academicYear', '2025-26')
      .attach('file', validPdfBuffer, {
        filename: 'dbms.pdf',
        contentType: 'application/pdf',
      });

    const resourceId = uploadRes.body.data.resource._id;

    const rejectRes = await adminAgent
      .patch(`/api/admin/resources/${resourceId}/reject`)
      .send({ reason: 'Pages are blurry and unreadable.' });

    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.resource.status).toBe('REJECTED');

    const myUploads = await studentAgent.get('/api/resources/my-uploads');
    expect(myUploads.status).toBe(200);
    expect(myUploads.body.data.resources[0].rejectionReason).toBe(
      'Pages are blurry and unreadable.'
    );
  });
});

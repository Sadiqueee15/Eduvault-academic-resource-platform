process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_eduvault_only';
process.env.JWT_REFRESH_SECRET = 'test_jwt_refresh_secret_key_for_eduvault_only';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { testMemoryStore } = require('../src/services/storageService');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
  testMemoryStore.clear();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

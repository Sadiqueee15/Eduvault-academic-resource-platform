const mongoose = require('mongoose');
const { env } = require('./env');

const connectDB = async () => {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(env.mongodbUri);
  return conn;
};

module.exports = { connectDB };

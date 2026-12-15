const app = require('./app');
const { env } = require('./config/env');
const { connectDB } = require('./config/db');
const { seedDefaultTaxonomies } = require('./utils/seedDefaults');

const validateRequiredSecrets = () => {
  if (!env.jwtSecret || !env.jwtRefreshSecret) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be set in environment variables.');
  }
};

const startServer = async () => {
  try {
    validateRequiredSecrets();
    await connectDB();
    await seedDefaultTaxonomies();

    const server = app.listen(env.port, () => {
      console.log(`EduVault API server running on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start EduVault server:', error.message);
    process.exit(1);
  }
};

startServer();

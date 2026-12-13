import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { emailStatus } from './services/email.service.js';
import { logger } from './config/logger.js';

async function start() {
  await connectDb();
  const cloudinaryReady = configureCloudinary();
  logger.info({ cloudinaryReady }, 'Cloudinary configuration status');
  logger.info({ email: emailStatus() }, 'Email configuration status');

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, 'Server listening');
  });

  const shutdown = (signal) => {
    logger.info({ signal }, 'Shutting down');
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});


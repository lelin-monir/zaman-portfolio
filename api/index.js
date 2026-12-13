// Vercel serverless entry point: runs the Express API from server/ for every
// /api/* request (vercel.json rewrites /api/:path* here; req.url keeps the
// original path, so the app's /api/... routes match as usual).
import { createApp } from '../server/src/app.js';
import { connectDb } from '../server/src/config/db.js';
import { configureCloudinary } from '../server/src/config/cloudinary.js';
import { emailStatus } from '../server/src/services/email.service.js';
import { logger } from '../server/src/config/logger.js';

const app = createApp();

// Reused across requests while the function instance stays warm.
let ready;
function ensureReady() {
  if (!ready) {
    ready = connectDb()
      .then(() => configureCloudinary())
      .then(() => logger.info({ email: emailStatus() }, 'Email configuration status'))
      .catch((err) => {
        ready = undefined; // retry on the next request
        throw err;
      });
  }
  return ready;
}

export default async function handler(req, res) {
  try {
    await ensureReady();
  } catch (err) {
    logger.error({ err }, 'Database connection failed');
    res.statusCode = 503;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: { code: 'DB_UNAVAILABLE', message: 'The database is not reachable right now.' } }));
    return;
  }
  return app(req, res);
}

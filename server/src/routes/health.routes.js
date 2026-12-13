import { Router } from 'express';
import mongoose from 'mongoose';
import { dbStatus } from '../config/db.js';
import { emailStatus } from '../services/email.service.js';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  const db = dbStatus();
  const ok = db === 'connected';
  const { configured, from, testSender } = emailStatus();
  res.status(ok ? 200 : 503).json({
    data: {
      status: ok ? 'ok' : 'degraded',
      db,
      // Mail diagnostics that never include the API key: lets the owner check
      // production email config from here even when locked out of the admin.
      email: { configured, from, testSender },
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

healthRouter.get('/ready', (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ data: { ready } });
});

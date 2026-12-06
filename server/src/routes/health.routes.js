import { Router } from 'express';
import mongoose from 'mongoose';
import { dbStatus } from '../config/db.js';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  const db = dbStatus();
  const ok = db === 'connected';
  res.status(ok ? 200 : 503).json({
    data: {
      status: ok ? 'ok' : 'degraded',
      db,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

healthRouter.get('/ready', (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ data: { ready } });
});

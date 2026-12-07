import express, { Router } from 'express';
import { handleResendWebhook } from '../controllers/webhook.controller.js';

export const webhookRouter = Router();

// Resend signs the raw request body, so this route must run before express.json().
webhookRouter.post('/resend', express.raw({ type: '*/*', limit: '1mb' }), handleResendWebhook);

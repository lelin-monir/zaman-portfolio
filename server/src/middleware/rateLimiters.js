import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

function makeLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: { code: 'RATE_LIMITED', message } },
  });
}

export const loginLimiter = makeLimiter({
  windowMs: env.LOGIN_WINDOW_MS,
  max: env.LOGIN_MAX_ATTEMPTS,
  message: 'Too many login attempts. Please try again later.',
});

export const loginLinkLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many sign-in link requests. Please try again later.',
});

export const contactLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many messages. Please try again later.',
});

export const chatLimiter = makeLimiter({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Too many chat requests. Please slow down.',
});

export const uploadLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many uploads. Please try again later.',
});

export const apiLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many requests. Please slow down.',
});

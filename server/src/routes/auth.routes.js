import { Router } from 'express';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { AdminUser } from '../models/AdminUser.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { unauthorized, badRequest } from '../utils/httpError.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10).max(200),
});

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role, tv: user.tokenVersion }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

authRouter.post(
  '/login',
  loginLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await AdminUser.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    // Constant-time-ish: always run a hash check shape to avoid trivial user enumeration by timing.
    const dummyHash = '$argon2id$v=19$m=65536,t=3,p=4$c2FsdHNhbHRzYWx0$8P8Qm6q4qYvM9o3Q2f2vT8eYw9eQeW0lS2rWf0YhQ0k';
    const valid = await argon2.verify(user?.passwordHash || dummyHash, password).catch(() => false);
    if (!user || !user.isActive || !valid) {
      throw unauthorized('Invalid email or password.');
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken(user);
    setAuthCookie(res, token);
    res.json({ data: { user: user.toSafeJSON() } });
  })
);

authRouter.post(
  '/logout',
  asyncHandler(async (_req, res) => {
    clearAuthCookie(res);
    res.json({ data: { ok: true } });
  })
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ data: { user: req.user.toSafeJSON() } });
  })
);

authRouter.post(
  '/change-password',
  requireAuth,
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (currentPassword === newPassword) {
      throw badRequest('New password must be different from the current password.');
    }
    const valid = await argon2.verify(req.user.passwordHash, currentPassword).catch(() => false);
    if (!valid) throw unauthorized('Current password is incorrect.');

    req.user.passwordHash = await argon2.hash(newPassword);
    req.user.tokenVersion += 1;
    await req.user.save();

    const token = signToken(req.user);
    setAuthCookie(res, token);
    res.json({ data: { user: req.user.toSafeJSON() } });
  })
);

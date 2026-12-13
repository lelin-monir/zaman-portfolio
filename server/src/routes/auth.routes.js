import { Router } from 'express';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { AdminUser } from '../models/AdminUser.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import { loginLimiter, loginLinkLimiter } from '../middleware/rateLimiters.js';
import { unauthorized, badRequest } from '../utils/httpError.js';
import { createLoginToken, hashLoginToken, loginLinkUrl, LOGIN_LINK_TTL_MS } from '../utils/loginLink.js';
import { sendLoginLinkEmail } from '../services/email.service.js';
import { getOrCreateSiteSettings } from '../models/SiteSettings.js';
import { logger } from '../config/logger.js';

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

const loginLinkRequestSchema = z.object({
  email: z.string().trim().email().max(200),
});

const loginLinkVerifySchema = z.object({
  token: z.string().trim().min(20).max(200),
});

// Ask for an emailed sign-in link. The reply is the same whether or not the
// email belongs to an admin, so it does not reveal which addresses have accounts.
authRouter.post(
  '/login-link',
  loginLinkLimiter,
  validateBody(loginLinkRequestSchema),
  asyncHandler(async (req, res) => {
    const email = req.body.email.toLowerCase();
    const user = await AdminUser.findOne({ email, isActive: true });

    if (user) {
      const { token, hash, expiresAt } = createLoginToken();
      await AdminUser.updateOne(
        { _id: user._id },
        { $set: { loginLinkHash: hash, loginLinkExpiresAt: expiresAt } }
      );
      const url = loginLinkUrl(token, { sitePublicUrl: env.SITE_PUBLIC_URL, clientUrl: env.CLIENT_URL });
      // Awaited: serverless hosts (Vercel) may stop work once the reply is sent.
      try {
        const settings = await getOrCreateSiteSettings();
        const result = await sendLoginLinkEmail({
          to: user.email,
          url,
          minutes: Math.round(LOGIN_LINK_TTL_MS / 60000),
          ownerName: settings?.ownerName,
        });
        if (!result?.ok) {
          // Error level with the Resend detail: the reply below stays generic
          // (so it cannot reveal which emails have accounts), which makes this
          // log the only place a broken mail setup is visible.
          logger.error(
            {
              reason: result?.reason,
              resendError: result?.error
                ? {
                    name: result.error.name,
                    message: result.error.message,
                    statusCode: result.error.statusCode,
                  }
                : undefined,
            },
            'Sign-in link email was NOT sent'
          );
        }
      } catch (error) {
        logger.error({ error }, 'Sign-in link email failed');
      }
    }

    res.json({
      data: { ok: true, message: 'If that email belongs to an admin, a sign-in link is on its way.' },
    });
  })
);

// Exchange a sign-in link token for a session. Each link works once.
authRouter.post(
  '/login-link/verify',
  loginLimiter,
  validateBody(loginLinkVerifySchema),
  asyncHandler(async (req, res) => {
    const hash = hashLoginToken(req.body.token);
    // Atomically find and clear the token so the same link cannot be used twice.
    const user = await AdminUser.findOneAndUpdate(
      { loginLinkHash: hash, loginLinkExpiresAt: { $gt: new Date() }, isActive: true },
      { $unset: { loginLinkHash: 1, loginLinkExpiresAt: 1 }, $set: { lastLoginAt: new Date() } },
      { new: true }
    );
    if (!user) throw unauthorized('This sign-in link is invalid, already used, or expired. Ask for a new one.');

    setAuthCookie(res, signToken(user));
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

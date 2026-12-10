import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { unauthorized, forbidden } from '../utils/httpError.js';
import { AdminUser } from '../models/AdminUser.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (!token) throw unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw unauthorized('Session is invalid or expired. Please sign in again.');
  }

  const user = await AdminUser.findById(payload.sub).select('+passwordHash');
  if (!user || !user.isActive) throw unauthorized('Account is not available.');
  if (payload.tv !== user.tokenVersion) throw unauthorized('Session is no longer valid.');

  req.user = user;
  next();
});

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    next();
  };
}

// Cookie lifetime follows JWT_EXPIRES_IN (jsonwebtoken `ms` format, or a
// bare number meaning seconds) so the two can't drift apart.
export function parseTokenExpiryMs(expiresIn) {
  const match = /^(\d+)(ms|s|m|h|d|w|y)?$/.exec(String(expiresIn).trim());
  if (!match) return 8 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const multipliers = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000, w: 604_800_000, y: 31_536_000_000 };
  return value * (multipliers[match[2] ?? 's'] ?? 1000);
}

export function setAuthCookie(res, token) {
  res.cookie(env.COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    maxAge: parseTokenExpiryMs(env.JWT_EXPIRES_IN),
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(env.COOKIE_NAME, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: '/',
  });
}

import { env } from '../config/env.js';
import { forbidden } from '../utils/httpError.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const allowedOrigins = env.CLIENT_URL.split(',')
  .map((s) => s.trim())
  .filter(Boolean);

/**
 * CSRF hardening: browsers always send Origin on cross-site mutating requests.
 * Reject state-changing requests from origins outside the allowlist. Requests
 * without an Origin header (server-to-server, curl, same-origin GET) pass.
 */
export function requireTrustedOrigin(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin) return next();
  if (allowedOrigins.includes(origin)) return next();
  return next(forbidden('Request origin is not allowed'));
}

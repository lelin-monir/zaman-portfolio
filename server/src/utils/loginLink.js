import crypto from 'node:crypto';

export const LOGIN_LINK_TTL_MS = 15 * 60 * 1000;

export function hashLoginToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

/** A new random sign-in token, plus the hash to store and when it expires. */
export function createLoginToken(now = Date.now()) {
  const token = crypto.randomBytes(32).toString('base64url');
  return { token, hash: hashLoginToken(token), expiresAt: new Date(now + LOGIN_LINK_TTL_MS) };
}

/**
 * The site address the emailed link should open. SITE_PUBLIC_URL wins in
 * production; otherwise the first allowed client origin is used.
 */
export function loginLinkUrl(token, { sitePublicUrl = '', clientUrl = '' } = {}) {
  const firstClient = String(clientUrl).split(',').map((s) => s.trim()).find(Boolean) || '';
  const base = (String(sitePublicUrl).trim() || firstClient).replace(/\/+$/, '');
  // The token goes in the fragment so it never reaches server logs or Referer headers.
  return `${base}/admin/login/verify#token=${encodeURIComponent(token)}`;
}

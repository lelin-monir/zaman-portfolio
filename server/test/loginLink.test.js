import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createLoginToken, hashLoginToken, loginLinkUrl, LOGIN_LINK_TTL_MS } from '../src/utils/loginLink.js';

test('createLoginToken returns a long random token and stores only its hash', () => {
  const a = createLoginToken(0);
  const b = createLoginToken(0);
  assert.ok(a.token.length >= 40);
  assert.notEqual(a.token, b.token);
  assert.notEqual(a.hash, a.token);
  assert.equal(a.hash, crypto.createHash('sha256').update(a.token).digest('hex'));
  assert.equal(hashLoginToken(a.token), a.hash);
});

test('createLoginToken expires after 15 minutes', () => {
  const { expiresAt } = createLoginToken(1_000);
  assert.equal(LOGIN_LINK_TTL_MS, 15 * 60 * 1000);
  assert.equal(expiresAt.getTime(), 1_000 + LOGIN_LINK_TTL_MS);
});

test('loginLinkUrl prefers SITE_PUBLIC_URL and keeps the token in the fragment', () => {
  const url = loginLinkUrl('abc_-123', {
    sitePublicUrl: 'https://zaman.adgift.shop/',
    clientUrl: 'http://localhost:5173',
  });
  assert.equal(url, 'https://zaman.adgift.shop/admin/login/verify#token=abc_-123');
});

test('loginLinkUrl falls back to the first CLIENT_URL origin', () => {
  const url = loginLinkUrl('t', { sitePublicUrl: '', clientUrl: ' https://a.example , https://b.example' });
  assert.equal(url, 'https://a.example/admin/login/verify#token=t');
});

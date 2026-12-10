import test from 'node:test';
import assert from 'node:assert/strict';

process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/portfolio-test';
process.env.JWT_SECRET = 'test-secret-value-that-is-at-least-32-characters';

const { requireRole, parseTokenExpiryMs } = await import('../src/middleware/auth.js');
const { requireTrustedOrigin } = await import('../src/middleware/requireTrustedOrigin.js');

function callRole(reqUser, roles) {
  const req = { user: reqUser };
  let error;
  requireRole(...roles)(req, {}, (err) => {
    error = err;
  });
  return error;
}

test('requireRole allows a matching role', () => {
  const err = callRole({ role: 'admin' }, ['admin', 'editor']);
  assertNoError(err);
});

test('requireRole rejects a non-matching role', () => {
  const err = callRole({ role: 'viewer' }, ['admin']);
  assert.equal(err?.status, 403);
});

test('requireRole requires an authenticated user', () => {
  const err = callRole(undefined, ['admin']);
  assert.equal(err?.status, 401);
});

function assertNoError(err) {
  if (err) throw new Error(`Expected no error, got ${err.message || err}`);
}

function callOrigin(method, origin) {
  const req = { method, headers: origin ? { origin } : {} };
  let error;
  requireTrustedOrigin(req, {}, (err) => {
    error = err;
  });
  return error;
}

test('requireTrustedOrigin allows safe methods from any origin', () => {
  assertNoError(callOrigin('GET', 'https://evil.example'));
});

test('requireTrustedOrigin allows server-to-server requests without Origin', () => {
  assertNoError(callOrigin('POST'));
});

test('requireTrustedOrigin allows the configured client origin', () => {
  assertNoError(callOrigin('POST', 'http://localhost:5173'));
});

test('parseTokenExpiryMs parses jsonwebtoken expiry formats', () => {
  assert.equal(parseTokenExpiryMs('8h'), 8 * 60 * 60 * 1000);
  assert.equal(parseTokenExpiryMs('30m'), 30 * 60 * 1000);
  assert.equal(parseTokenExpiryMs('3600'), 3600 * 1000);
  assert.equal(parseTokenExpiryMs('7d'), 7 * 24 * 60 * 60 * 1000);
  assert.equal(parseTokenExpiryMs('garbage'), 8 * 60 * 60 * 1000);
});

test('requireTrustedOrigin blocks a foreign mutating origin', () => {
  const err = callOrigin('POST', 'https://evil.example');
  assert.equal(err?.status, 403);
});

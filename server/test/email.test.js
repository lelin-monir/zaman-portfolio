import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/portfolio-test';
process.env.JWT_SECRET = 'test-secret-value-that-is-at-least-32-characters';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.RESEND_API_KEY = 're_test_key_for_status_checks_only';
delete process.env.RESEND_FROM_EMAIL;

const { emailStatus, isTestSenderAddress } = await import('../src/services/email.service.js');

test('isTestSenderAddress flags the shared Resend test sender', () => {
  assert.equal(isTestSenderAddress('onboarding@resend.dev'), true);
  assert.equal(isTestSenderAddress('Portfolio <onboarding@resend.dev>'), true);
});

test('isTestSenderAddress accepts verified-domain senders', () => {
  assert.equal(isTestSenderAddress('noreply@zaman.adgift.shop'), false);
  assert.equal(isTestSenderAddress('Mohmmad Monir <hello@example.com>'), false);
  assert.equal(isTestSenderAddress(''), false);
});

test('emailStatus reports configuration without the API key', () => {
  const status = emailStatus();
  assert.equal(status.configured, true);
  assert.equal(status.from, 'onboarding@resend.dev');
  assert.equal(status.testSender, true);
  assert.equal('apiKey' in status, false);
  assert.equal(JSON.stringify(status).includes('re_test_key'), false);
});

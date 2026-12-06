import test from 'node:test';
import assert from 'node:assert/strict';
import { contactSchema } from '../src/validators/contact.js';
import { chatSchema } from '../src/validators/chat.js';

test('contactSchema accepts a valid message', () => {
  const result = contactSchema.safeParse({
    name: 'Test User',
    email: 'test@example.com',
    subject: 'Hello',
    message: 'This is a valid message body.',
  });
  assert.equal(result.success, true);
});

test('contactSchema rejects invalid email', () => {
  const result = contactSchema.safeParse({
    name: 'Test User',
    email: 'not-an-email',
    message: 'This is a valid message body.',
  });
  assert.equal(result.success, false);
});

test('contactSchema rejects short messages', () => {
  const result = contactSchema.safeParse({
    name: 'Test User',
    email: 'test@example.com',
    message: 'short',
  });
  assert.equal(result.success, false);
});

test('chatSchema accepts a normal message and optional session', () => {
  const result = chatSchema.safeParse({ message: 'What projects are published?', sessionId: 'session-123' });
  assert.equal(result.success, true);
});

test('chatSchema rejects empty or oversized messages', () => {
  assert.equal(chatSchema.safeParse({ message: '' }).success, false);
  assert.equal(chatSchema.safeParse({ message: 'x'.repeat(1001) }).success, false);
});

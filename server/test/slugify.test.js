import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSlug } from '../src/utils/slugify.js';

test('makeSlug lowercases and hyphenates', () => {
  assert.equal(makeSlug('Hello World!'), 'hello-world');
});

test('makeSlug strips unsafe characters and trims separators', () => {
  assert.equal(makeSlug('  MERN / React --- Project  '), 'mern-react-project');
});

test('makeSlug caps length at 120 chars', () => {
  const slug = makeSlug('a'.repeat(300));
  assert.equal(slug.length, 120);
});

test('makeSlug handles empty input', () => {
  assert.equal(makeSlug(''), '');
  assert.equal(makeSlug(undefined), '');
});

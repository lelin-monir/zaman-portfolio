import test from 'node:test';
import assert from 'node:assert/strict';

const { projectSchema, skillSchema, siteSettingsSchema } = await import('../src/validators/admin.js');
const { detectFileType } = await import('../src/middleware/upload.js');

test('projectSchema accepts a normal draft payload with empty slug', () => {
  const res = projectSchema.safeParse({
    title: 'New Project',
    slug: '',
    status: 'draft',
    technologies: ['React'],
    liveUrl: 'https://example.com',
    coverImage: { url: 'https://cdn.example.com/a.jpg', publicId: 'a', alt: '' },
    _id: 'should-be-stripped',
    createdAt: '2024-01-01T00:00:00.000Z',
  });
  assert.equal(res.success, true, JSON.stringify(res.error?.issues));
  assert.equal(res.data._id, undefined);
});

test('projectSchema rejects javascript: URLs', () => {
  const res = projectSchema.safeParse({ title: 'X', liveUrl: 'javascript:alert(1)' });
  assert.equal(res.success, false);
});

test('projectSchema rejects unknown status values', () => {
  const res = projectSchema.safeParse({ title: 'X', status: 'archived' });
  assert.equal(res.success, false);
});

test('partial projectSchema allows media-only patches (image autosave)', () => {
  const res = projectSchema.partial().safeParse({
    coverImage: { url: 'https://cdn.example.com/b.png', publicId: 'b', alt: 'B' },
  });
  assert.equal(res.success, true, JSON.stringify(res.error?.issues));
});

test('skillSchema requires name and category', () => {
  assert.equal(skillSchema.safeParse({ name: 'React' }).success, false);
  assert.equal(skillSchema.safeParse({ name: 'React', category: 'Development', sortOrder: 2 }).success, true);
});

test('siteSettingsSchema rejects wrongly-typed nested sections', () => {
  assert.equal(siteSettingsSchema.safeParse({ contact: 'not-an-object' }).success, false);
  assert.equal(siteSettingsSchema.safeParse({ contact: { email: 'not-an-email' } }).success, false);
  assert.equal(
    siteSettingsSchema.safeParse({ contact: { email: 'a@b.com', formEnabled: true }, footerText: 'hi' }).success,
    true,
  );
});

test('detectFileType identifies common file signatures', () => {
  assert.equal(detectFileType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2])), 'image/jpeg');
  assert.equal(detectFileType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2])), 'image/png');
  assert.equal(detectFileType(Buffer.from('GIF89a....')), 'image/gif');
  assert.equal(detectFileType(Buffer.from('%PDF-1.7 blah')), 'application/pdf');
  assert.equal(detectFileType(Buffer.from('not a real file')), null);
});

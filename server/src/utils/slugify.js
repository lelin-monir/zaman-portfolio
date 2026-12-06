import slugifyLib from 'slugify';

export function makeSlug(value) {
  return slugifyLib(String(value || ''), {
    lower: true,
    strict: true,
    trim: true,
  }).slice(0, 120);
}

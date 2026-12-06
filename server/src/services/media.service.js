import { Readable } from 'node:stream';
import { cloudinary, configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { badRequest } from '../utils/httpError.js';

export function ensureMediaReady() {
  if (!isCloudinaryConfigured()) {
    throw badRequest('Media storage is not configured. Set CLOUDINARY_* values in server/.env.');
  }
  configureCloudinary();
}

export function uploadBuffer(buffer, { folder, resourceType = 'image', filename } = {}) {
  ensureMediaReady();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder || env.CLOUDINARY_FOLDER || 'portfolio',
        resource_type: resourceType,
        filename_override: filename,
        use_filename: true,
        unique_filename: true,
        overwrite: false,
      },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    Readable.from(buffer).pipe(stream);
  });
}

export async function deleteAsset(publicId, resourceType = 'image') {
  if (!publicId) return { result: 'skipped' };
  ensureMediaReady();
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
}

export function shapeMedia(result, alt = '') {
  if (!result) return null;
  return {
    url: result.secure_url,
    publicId: result.public_id,
    alt,
    width: result.width,
    height: result.height,
    format: result.format,
    resourceType: result.resource_type,
    bytes: result.bytes,
  };
}

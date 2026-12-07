import multer from 'multer';
import { badRequest } from '../utils/httpError.js';

// Vercel rejects request bodies over 4.5 MB, so files stay under 4 MB
// (the rest of the multipart request needs a little room too).
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_DOC_BYTES = 4 * 1024 * 1024;

const imageMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const docMimes = new Set(['application/pdf', ...imageMimes]);

function makeUpload(allowed, maxBytes) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (!allowed.has(file.mimetype)) {
        return cb(badRequest(`Unsupported file type: ${file.mimetype}`));
      }
      cb(null, true);
    },
  });
}

export const uploadImage = makeUpload(imageMimes, MAX_IMAGE_BYTES).single('file');
export const uploadDocument = makeUpload(docMimes, MAX_DOC_BYTES).single('file');

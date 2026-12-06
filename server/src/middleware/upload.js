import multer from 'multer';
import { badRequest } from '../utils/httpError.js';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_DOC_BYTES = 10 * 1024 * 1024;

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

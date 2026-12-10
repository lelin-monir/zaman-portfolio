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

// The declared mimetype comes from the client and can be spoofed, so verify
// the file's magic bytes match it before anything is stored.
export function detectFileType(buffer) {
  if (!buffer || buffer.length < 4) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'image/png';
  const head = buffer.subarray(0, 16).toString('latin1');
  if (head.startsWith('GIF87a') || head.startsWith('GIF89a')) return 'image/gif';
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') return 'image/webp';
  if (head.startsWith('%PDF-')) return 'application/pdf';
  if (head.slice(4, 8) === 'ftyp' && ['avif', 'avis', 'mif1', 'mif2'].includes(head.slice(8, 12))) return 'image/avif';
  return null;
}

export function requireMatchingFileType(req, _res, next) {
  if (!req.file) return next();
  const detected = detectFileType(req.file.buffer);
  if (!detected || detected !== req.file.mimetype) {
    return next(badRequest('File contents do not match the declared file type.'));
  }
  return next();
}

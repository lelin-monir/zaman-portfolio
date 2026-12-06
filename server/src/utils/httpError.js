export class HttpError extends Error {
  constructor(status, message, details, code) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code || `HTTP_${status}`;
    this.details = details;
  }
}

export function notFound(message = 'Resource not found') {
  return new HttpError(404, message, undefined, 'NOT_FOUND');
}

export function unauthorized(message = 'Authentication required') {
  return new HttpError(401, message, undefined, 'UNAUTHORIZED');
}

export function forbidden(message = 'You do not have permission to perform this action') {
  return new HttpError(403, message, undefined, 'FORBIDDEN');
}

export function badRequest(message = 'Invalid request', details) {
  return new HttpError(400, message, details, 'BAD_REQUEST');
}

export function conflict(message = 'Conflict', details) {
  return new HttpError(409, message, details, 'CONFLICT');
}

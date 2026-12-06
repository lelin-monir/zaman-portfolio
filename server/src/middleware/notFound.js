import { notFound } from '../utils/httpError.js';

export function notFoundHandler(req, _res, next) {
  next(notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

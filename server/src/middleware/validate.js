import { ZodError } from 'zod';

function parse(schema, source) {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) return next(result.error);
    req[source] = result.data;
    next();
  };
}

export const validateBody = (schema) => parse(schema, 'body');
export const validateQuery = (schema) => parse(schema, 'query');
export const validateParams = (schema) => parse(schema, 'params');

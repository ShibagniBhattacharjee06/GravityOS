import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiResponse } from '../utils/response.js';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(`[API Error ${req.method} ${req.url}]`, err);

  if (err instanceof ZodError) {
    const details = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return ApiResponse.error(req, res, 'Request payload validation failed.', 400, 'VALIDATION_ERROR', details);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'An internal server error occurred';
  const errorCode = err.code || err.name || 'INTERNAL_SERVER_ERROR';

  return ApiResponse.error(req, res, message, statusCode, errorCode);
};

import { Request, Response } from 'express';

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export class ApiResponse {
  static success(
    req: Request,
    res: Response,
    data: any,
    statusCode: number = 200,
    pagination?: PaginationMeta
  ) {
    const requestId = (req.headers['x-request-id'] as string) || `req_${Date.now()}`;

    return res.status(statusCode).json({
      success: true,
      data,
      meta: {
        requestId,
        timestamp: new Date().toISOString(),
        version: 'v1',
        ...(pagination && { pagination }),
      },
    });
  }

  static error(
    req: Request,
    res: Response,
    message: string,
    statusCode: number = 500,
    errorCode: string = 'INTERNAL_ERROR',
    details?: any
  ) {
    const requestId = (req.headers['x-request-id'] as string) || `req_${Date.now()}`;

    return res.status(statusCode).json({
      success: false,
      error: {
        code: errorCode,
        message,
        ...(details && { details }),
      },
      meta: {
        requestId,
        timestamp: new Date().toISOString(),
        version: 'v1',
      },
    });
  }
}

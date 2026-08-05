import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_CONFIG } from '../config/jwt.js';
import { JwtAccessPayload, UserRole } from '../types/auth.js';

export interface AuthenticatedRequest extends Request {
  user?: JwtAccessPayload;
}

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : null;

  if (!token) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Access token is required in Authorization header (Bearer <token>)',
    });
  }

  try {
    const payload = jwt.verify(token, JWT_CONFIG.accessSecret) as JwtAccessPayload;
    req.user = payload;
    return next();
  } catch (err: any) {
    return res.status(401).json({
      error: 'TOKEN_INVALID',
      message: 'Access token has expired or is invalid.',
    });
  }
};

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Authentication required before accessing this resource.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: `Insufficient permissions. Required role: [${allowedRoles.join(', ')}]`,
      });
    }

    return next();
  };
};

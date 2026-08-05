import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { AuthService } from '../services/auth.service.js';
import {
  GoogleAuthSchema,
  LoginUserSchema,
  RefreshTokenSchema,
  RegisterUserSchema,
} from '../schemas/auth.schema.js';

export class AuthController {
  /** POST /api/v1/auth/register */
  static async register(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = RegisterUserSchema.parse(req.body);
      const result = await AuthService.register(validated);
      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  }

  /** POST /api/v1/auth/login */
  static async login(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = LoginUserSchema.parse(req.body);
      const result = await AuthService.login(validated);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  /** POST /api/v1/auth/google */
  static async googleAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = GoogleAuthSchema.parse(req.body);
      const result = await AuthService.googleAuth(validated);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  /** POST /api/v1/auth/refresh */
  static async refresh(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = RefreshTokenSchema.parse(req.body);
      const tokens = await AuthService.refreshToken(validated.refreshToken);
      return res.status(200).json({ tokens });
    } catch (err) {
      return next(err);
    }
  }

  /** GET /api/v1/auth/me */
  static async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const userProfile = await AuthService.getProfile(userId);
      return res.status(200).json({ user: userProfile });
    } catch (err) {
      return next(err);
    }
  }
}

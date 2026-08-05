import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { HabitatService } from '../services/habitat.service.js';
import { CreateHabitatSchema, CreateHabitatVersionSchema } from '../schemas/habitat.schema.js';
import { ApiResponse } from '../utils/response.js';

export class HabitatController {
  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = CreateHabitatSchema.parse(req.body);
      const userId = req.user!.userId;
      const result = await HabitatService.createHabitatTransactional(userId, validated);
      return ApiResponse.success(req, res, result, 201);
    } catch (err) {
      return next(err);
    }
  }

  static async createVersion(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = CreateHabitatVersionSchema.parse(req.body);
      const userId = req.user!.userId;
      const habitatId = req.params.id;
      const newVersion = await HabitatService.createNewVersion(habitatId, userId, validated);
      return ApiResponse.success(req, res, { version: newVersion }, 201);
    } catch (err) {
      return next(err);
    }
  }

  static async getByMission(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { missionId } = req.params;
      const habitats = await HabitatService.getMissionHabitats(missionId);
      return ApiResponse.success(req, res, { habitats });
    } catch (err) {
      return next(err);
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const habitat = await HabitatService.getHabitatById(req.params.id);
      return ApiResponse.success(req, res, { habitat });
    } catch (err) {
      return next(err);
    }
  }

  static async getVersionHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const branch = (req.query.branch as string) || 'main';
      const versions = await HabitatService.getVersionHistory(id, branch);
      return ApiResponse.success(req, res, { versions });
    } catch (err) {
      return next(err);
    }
  }
}

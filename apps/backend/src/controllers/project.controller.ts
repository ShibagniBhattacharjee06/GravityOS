import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { ProjectService } from '../services/project.service.js';
import { CreateProjectSchema, UpdateProjectSchema } from '../schemas/project.schema.js';
import { ApiResponse } from '../utils/response.js';

export class ProjectController {
  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = CreateProjectSchema.parse(req.body);
      const userId = req.user!.userId;
      const project = await ProjectService.createProject(userId, validated);
      return ApiResponse.success(req, res, { project }, 201);
    } catch (err) {
      return next(err);
    }
  }

  static async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const pageSize = req.query.pageSize ? parseInt(req.query.pageSize as string, 10) : 20;
      const search = req.query.search as string;
      const sort = req.query.sort as string;
      const order = (req.query.order as string) === 'asc' ? 'asc' : 'desc';

      const { projects, pagination } = await ProjectService.getPaginatedProjects({
        userId,
        page,
        pageSize,
        search,
        sort,
        order,
      });

      return ApiResponse.success(req, res, { projects }, 200, pagination);
    } catch (err) {
      return next(err);
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.getProjectById(req.params.id);
      return ApiResponse.success(req, res, { project });
    } catch (err) {
      return next(err);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = UpdateProjectSchema.parse(req.body);
      const userId = req.user!.userId;
      const currentVersionLock = req.body.versionLock || 1;
      const updated = await ProjectService.updateProject(req.params.id, userId, currentVersionLock, validated);
      return ApiResponse.success(req, res, { project: updated });
    } catch (err) {
      return next(err);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      await ProjectService.deleteProject(req.params.id, userId);
      return ApiResponse.success(req, res, { message: 'Project deleted successfully (soft-delete).' });
    } catch (err) {
      return next(err);
    }
  }
}

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { MissionService } from '../services/mission.service.js';
import { CreateMissionSchema, UpdateMissionSchema } from '../schemas/mission.schema.js';

export class MissionController {
  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = CreateMissionSchema.parse(req.body);
      const userId = req.user!.userId;
      const mission = await MissionService.createMission(userId, validated);
      return res.status(201).json({ success: true, mission });
    } catch (err) {
      return next(err);
    }
  }

  static async getByProject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { projectId } = req.params;
      const missions = await MissionService.getProjectMissions(projectId);
      return res.status(200).json({ success: true, missions });
    } catch (err) {
      return next(err);
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const mission = await MissionService.getMissionById(req.params.id);
      return res.status(200).json({ success: true, mission });
    } catch (err) {
      return next(err);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const validated = UpdateMissionSchema.parse(req.body);
      const userId = req.user!.userId;
      const updated = await MissionService.updateMission(req.params.id, userId, validated);
      return res.status(200).json({ success: true, mission: updated });
    } catch (err) {
      return next(err);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      await MissionService.deleteMission(req.params.id, userId);
      return res.status(200).json({ success: true, message: 'Mission deleted successfully.' });
    } catch (err) {
      return next(err);
    }
  }
}

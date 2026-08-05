import { MissionRepository, MissionRecord } from '../repositories/mission.repository.js';
import { ProjectService } from './project.service.js';
import { CreateMissionDTO, UpdateMissionDTO } from '../schemas/mission.schema.js';

export class MissionService {
  static async createMission(userId: string, dto: CreateMissionDTO): Promise<MissionRecord> {
    // Verify parent project ownership
    await ProjectService.getProjectById(dto.projectId);

    return MissionRepository.create({
      projectId: dto.projectId,
      name: dto.name,
      missionType: dto.missionType,
      description: dto.description,
      targetLaunchYear: dto.targetLaunchYear,
    });
  }

  static async getMissionById(id: string): Promise<MissionRecord> {
    const mission = await MissionRepository.findById(id);
    if (!mission) {
      const error: any = new Error(`Mission with ID '${id}' not found.`);
      error.statusCode = 404;
      throw error;
    }
    return mission;
  }

  static async getProjectMissions(projectId: string): Promise<MissionRecord[]> {
    await ProjectService.getProjectById(projectId);
    return MissionRepository.findAllByProject(projectId);
  }

  static async updateMission(id: string, userId: string, dto: UpdateMissionDTO): Promise<MissionRecord> {
    const mission = await this.getMissionById(id);
    await ProjectService.getProjectById(mission.project_id); // ownership check

    const updated = await MissionRepository.update(id, dto);
    return updated!;
  }

  static async deleteMission(id: string, userId: string): Promise<void> {
    const mission = await this.getMissionById(id);
    await ProjectService.getProjectById(mission.project_id); // ownership check

    await MissionRepository.delete(id);
  }
}

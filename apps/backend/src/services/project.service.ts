import { ProjectRepository, ProjectRecord, ProjectQueryParams } from '../repositories/project.repository.js';
import { CreateProjectDTO, UpdateProjectDTO } from '../schemas/project.schema.js';
import { PaginationMeta } from '../utils/response.js';

export class ProjectService {
  static async createProject(userId: string, dto: CreateProjectDTO): Promise<ProjectRecord> {
    return ProjectRepository.create({
      userId,
      organizationId: dto.organizationId,
      name: dto.name,
      description: dto.description,
      isPublic: dto.isPublic,
    });
  }

  static async getProjectById(id: string): Promise<ProjectRecord> {
    const project = await ProjectRepository.findById(id);
    if (!project) {
      const error: any = new Error(`Project with ID '${id}' not found.`);
      error.statusCode = 404;
      throw error;
    }
    return project;
  }

  static async getPaginatedProjects(params: ProjectQueryParams): Promise<{ projects: ProjectRecord[]; pagination: PaginationMeta }> {
    return ProjectRepository.findPaginated(params);
  }

  static async updateProject(
    id: string,
    userId: string,
    currentVersionLock: number,
    dto: UpdateProjectDTO
  ): Promise<ProjectRecord> {
    const project = await this.getProjectById(id);
    if (project.user_id !== userId) {
      const error: any = new Error('Forbidden: You do not own this project.');
      error.statusCode = 403;
      throw error;
    }
    return ProjectRepository.updateWithLock(id, currentVersionLock, dto);
  }

  static async deleteProject(id: string, userId: string): Promise<void> {
    const project = await this.getProjectById(id);
    if (project.user_id !== userId) {
      const error: any = new Error('Forbidden: You do not own this project.');
      error.statusCode = 403;
      throw error;
    }
    await ProjectRepository.softDelete(id, userId);
  }
}

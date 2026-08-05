import { queryDatabase } from '../config/database.js';
import { MissionType } from '@gravityos/shared';
import { PaginationMeta } from '../utils/response.js';

export interface MissionRecord {
  id: string;
  project_id: string;
  name: string;
  mission_type: MissionType;
  description: string | null;
  target_launch_year: number | null;
  version_lock: number;
  created_at: Date;
  updated_at: Date;
}

export interface MissionQueryParams {
  projectId: string;
  missionType?: MissionType;
  search?: string;
  page?: number;
  pageSize?: number;
}

export class MissionRepository {
  static async create(data: {
    projectId: string;
    name: string;
    missionType: MissionType;
    description?: string | null;
    targetLaunchYear?: number | null;
  }): Promise<MissionRecord> {
    const text = `
      INSERT INTO missions (project_id, name, mission_type, description, target_launch_year)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, project_id, name, mission_type, description, target_launch_year, version_lock, created_at, updated_at;
    `;
    const result = await queryDatabase(text, [
      data.projectId,
      data.name,
      data.missionType,
      data.description || null,
      data.targetLaunchYear || null,
    ]);
    return result.rows[0] as MissionRecord;
  }

  static async findById(id: string): Promise<MissionRecord | null> {
    const text = `
      SELECT id, project_id, name, mission_type, description, target_launch_year, version_lock, created_at, updated_at
      FROM missions
      WHERE id = $1 AND deleted_at IS NULL
      LIMIT 1;
    `;
    const result = await queryDatabase(text, [id]);
    if (result.rows.length === 0) return null;
    return result.rows[0] as MissionRecord;
  }

  static async findAllByProject(projectId: string): Promise<MissionRecord[]> {
    const text = `
      SELECT id, project_id, name, mission_type, description, target_launch_year, version_lock, created_at, updated_at
      FROM missions
      WHERE project_id = $1 AND deleted_at IS NULL
      ORDER BY updated_at DESC;
    `;
    const result = await queryDatabase(text, [projectId]);
    return result.rows as MissionRecord[];
  }

  static async findPaginatedByProject(params: MissionQueryParams): Promise<{ missions: MissionRecord[]; pagination: PaginationMeta }> {
    const page = params.page && params.page > 0 ? params.page : 1;
    const pageSize = params.pageSize && params.pageSize > 0 ? params.pageSize : 20;
    const offset = (page - 1) * pageSize;

    let whereClause = `WHERE project_id = $1 AND deleted_at IS NULL`;
    const queryParams: any[] = [params.projectId];

    if (params.missionType) {
      queryParams.push(params.missionType);
      whereClause += ` AND mission_type = $${queryParams.length}`;
    }

    if (params.search) {
      queryParams.push(`%${params.search}%`);
      whereClause += ` AND (name ILIKE $${queryParams.length} OR description ILIKE $${queryParams.length})`;
    }

    const countRes = await queryDatabase(`SELECT COUNT(*) FROM missions ${whereClause}`, queryParams);
    const total = parseInt(countRes.rows[0].count, 10);
    const totalPages = Math.ceil(total / pageSize);

    const dataQuery = `
      SELECT id, project_id, name, mission_type, description, target_launch_year, version_lock, created_at, updated_at
      FROM missions
      ${whereClause}
      ORDER BY updated_at DESC
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2};
    `;
    queryParams.push(pageSize, offset);

    const result = await queryDatabase(dataQuery, queryParams);

    return {
      missions: result.rows as MissionRecord[],
      pagination: { page, pageSize, total, totalPages },
    };
  }

  static async update(
    id: string,
    data: {
      name?: string;
      missionType?: MissionType;
      description?: string | null;
      targetLaunchYear?: number | null;
    }
  ): Promise<MissionRecord | null> {
    const text = `
      UPDATE missions
      SET name = COALESCE($1, name),
          mission_type = COALESCE($2, mission_type),
          description = COALESCE($3, description),
          target_launch_year = COALESCE($4, target_launch_year),
          version_lock = version_lock + 1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $5 AND deleted_at IS NULL
      RETURNING id, project_id, name, mission_type, description, target_launch_year, version_lock, created_at, updated_at;
    `;
    const result = await queryDatabase(text, [data.name, data.missionType, data.description, data.targetLaunchYear, id]);
    if (result.rows.length === 0) return null;
    return result.rows[0] as MissionRecord;
  }

  static async delete(id: string): Promise<boolean> {
    const text = `
      UPDATE missions
      SET deleted_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND deleted_at IS NULL;
    `;
    const result = await queryDatabase(text, [id]);
    return (result.rowCount ?? 0) > 0;
  }
}

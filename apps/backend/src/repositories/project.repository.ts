import { queryDatabase } from '../config/database.js';
import { PaginationMeta } from '../utils/response.js';

export interface ProjectRecord {
  id: string;
  user_id: string;
  organization_id: string | null;
  name: string;
  description: string | null;
  is_public: boolean;
  version_lock: number;
  created_at: Date;
  updated_at: Date;
}

export interface ProjectQueryParams {
  userId: string;
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export class ProjectRepository {
  static async create(data: {
    userId: string;
    organizationId?: string | null;
    name: string;
    description?: string | null;
    isPublic: boolean;
  }): Promise<ProjectRecord> {
    const text = `
      INSERT INTO projects (user_id, organization_id, name, description, is_public)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, user_id, organization_id, name, description, is_public, version_lock, created_at, updated_at;
    `;
    const result = await queryDatabase(text, [
      data.userId,
      data.organizationId || null,
      data.name,
      data.description || null,
      data.isPublic,
    ]);
    return result.rows[0] as ProjectRecord;
  }

  static async findById(id: string): Promise<ProjectRecord | null> {
    const text = `
      SELECT id, user_id, organization_id, name, description, is_public, version_lock, created_at, updated_at
      FROM projects
      WHERE id = $1 AND deleted_at IS NULL
      LIMIT 1;
    `;
    const result = await queryDatabase(text, [id]);
    if (result.rows.length === 0) return null;
    return result.rows[0] as ProjectRecord;
  }

  static async findPaginated(params: ProjectQueryParams): Promise<{ projects: ProjectRecord[]; pagination: PaginationMeta }> {
    const page = params.page && params.page > 0 ? params.page : 1;
    const pageSize = params.pageSize && params.pageSize > 0 ? params.pageSize : 20;
    const offset = (page - 1) * pageSize;
    const searchPattern = params.search ? `%${params.search}%` : null;

    let countQuery = `SELECT COUNT(*) FROM projects WHERE user_id = $1 AND deleted_at IS NULL`;
    const countParams: any[] = [params.userId];

    if (searchPattern) {
      countQuery += ` AND (name ILIKE $2 OR description ILIKE $2)`;
      countParams.push(searchPattern);
    }

    const countRes = await queryDatabase(countQuery, countParams);
    const total = parseInt(countRes.rows[0].count, 10);
    const totalPages = Math.ceil(total / pageSize);

    let dataQuery = `
      SELECT id, user_id, organization_id, name, description, is_public, version_lock, created_at, updated_at
      FROM projects
      WHERE user_id = $1 AND deleted_at IS NULL
    `;
    const dataParams: any[] = [params.userId];

    if (searchPattern) {
      dataQuery += ` AND (name ILIKE $2 OR description ILIKE $2)`;
      dataParams.push(searchPattern);
    }

    const sortCol = params.sort && ['name', 'created_at', 'updated_at'].includes(params.sort) ? params.sort : 'updated_at';
    const orderDir = params.order === 'asc' ? 'ASC' : 'DESC';

    dataQuery += ` ORDER BY ${sortCol} ${orderDir} LIMIT $${dataParams.length + 1} OFFSET $${dataParams.length + 2}`;
    dataParams.push(pageSize, offset);

    const result = await queryDatabase(dataQuery, dataParams);

    return {
      projects: result.rows as ProjectRecord[],
      pagination: { page, pageSize, total, totalPages },
    };
  }

  /** Update with Optimistic Locking */
  static async updateWithLock(
    id: string,
    currentVersionLock: number,
    data: { name?: string; description?: string | null; isPublic?: boolean }
  ): Promise<ProjectRecord> {
    const text = `
      UPDATE projects
      SET name = COALESCE($1, name),
          description = COALESCE($2, description),
          is_public = COALESCE($3, is_public),
          version_lock = version_lock + 1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $4 AND version_lock = $5 AND deleted_at IS NULL
      RETURNING id, user_id, organization_id, name, description, is_public, version_lock, created_at, updated_at;
    `;
    const result = await queryDatabase(text, [data.name, data.description, data.isPublic, id, currentVersionLock]);
    
    if (result.rows.length === 0) {
      const error: any = new Error('CONCURRENCY_CONFLICT: Project was modified by another user. Reload and try again.');
      error.statusCode = 409;
      throw error;
    }
    return result.rows[0] as ProjectRecord;
  }

  /** Soft Delete */
  static async softDelete(id: string, userId: string): Promise<boolean> {
    const text = `
      UPDATE projects
      SET deleted_at = CURRENT_TIMESTAMP, deleted_by = $2
      WHERE id = $1 AND deleted_at IS NULL;
    `;
    const result = await queryDatabase(text, [id, userId]);
    return (result.rowCount ?? 0) > 0;
  }
}

import { queryDatabase } from '../config/database.js';

export interface HabitatRecord {
  id: string;
  mission_id: string;
  name: string;
  description: string | null;
  active_version_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface HabitatVersionRecord {
  id: string;
  habitat_id: string;
  version_number: number;
  branch_name: string;
  commit_message: string;
  parent_version_id: string | null;
  radius_meters: number;
  rpm: number;
  deck_count: number;
  spoke_count: number;
  crew_capacity: number;
  material_id: string;
  payload_mass_tons: number;
  version_lock: number;
  author_id: string;
  created_at: Date;
}

export class HabitatRepository {
  static async createHabitat(missionId: string, name: string, description?: string): Promise<HabitatRecord> {
    const text = `
      INSERT INTO habitats (mission_id, name, description)
      VALUES ($1, $2, $3)
      RETURNING id, mission_id, name, description, active_version_id, created_at, updated_at;
    `;
    const result = await queryDatabase(text, [missionId, name, description || null]);
    return result.rows[0] as HabitatRecord;
  }

  static async createVersion(data: {
    habitatId: string;
    commitMessage: string;
    branchName?: string;
    parentVersionId?: string | null;
    radiusMeters: number;
    rpm: number;
    deckCount: number;
    spokeCount: number;
    crewCapacity: number;
    materialId: string;
    payloadMassTons: number;
    authorId: string;
  }): Promise<HabitatVersionRecord> {
    const branch = data.branchName || 'main';

    const versionQuery = `
      SELECT COALESCE(MAX(version_number), 0) + 1 AS next_version
      FROM habitat_versions
      WHERE habitat_id = $1 AND branch_name = $2;
    `;
    const versionRes = await queryDatabase(versionQuery, [data.habitatId, branch]);
    const nextVersionNumber = parseInt(versionRes.rows[0].next_version, 10);

    const text = `
      INSERT INTO habitat_versions (
        habitat_id, version_number, branch_name, commit_message, parent_version_id,
        radius_meters, rpm, deck_count, spoke_count, crew_capacity,
        material_id, payload_mass_tons, author_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id, habitat_id, version_number, branch_name, commit_message, parent_version_id,
                radius_meters, rpm, deck_count, spoke_count, crew_capacity,
                material_id, payload_mass_tons, version_lock, author_id, created_at;
    `;
    const params = [
      data.habitatId,
      nextVersionNumber,
      branch,
      data.commitMessage,
      data.parentVersionId || null,
      data.radiusMeters,
      data.rpm,
      data.deckCount,
      data.spokeCount,
      data.crewCapacity,
      data.materialId,
      data.payloadMassTons,
      data.authorId,
    ];

    const result = await queryDatabase(text, params);
    const newVersion = result.rows[0] as HabitatVersionRecord;

    await queryDatabase(`UPDATE habitats SET active_version_id = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`, [
      newVersion.id,
      data.habitatId,
    ]);

    return newVersion;
  }

  static async findHabitatById(id: string): Promise<HabitatRecord | null> {
    const text = `
      SELECT id, mission_id, name, description, active_version_id, created_at, updated_at
      FROM habitats
      WHERE id = $1 AND deleted_at IS NULL LIMIT 1;
    `;
    const result = await queryDatabase(text, [id]);
    if (result.rows.length === 0) return null;
    return result.rows[0] as HabitatRecord;
  }

  static async findAllByMission(missionId: string): Promise<HabitatRecord[]> {
    const text = `
      SELECT id, mission_id, name, description, active_version_id, created_at, updated_at
      FROM habitats
      WHERE mission_id = $1 AND deleted_at IS NULL
      ORDER BY updated_at DESC;
    `;
    const result = await queryDatabase(text, [missionId]);
    return result.rows as HabitatRecord[];
  }

  static async getVersionHistory(habitatId: string, branchName: string = 'main'): Promise<HabitatVersionRecord[]> {
    const text = `
      SELECT id, habitat_id, version_number, branch_name, commit_message, parent_version_id,
             radius_meters, rpm, deck_count, spoke_count, crew_capacity,
             material_id, payload_mass_tons, version_lock, author_id, created_at
      FROM habitat_versions
      WHERE habitat_id = $1 AND branch_name = $2
      ORDER BY version_number DESC;
    `;
    const result = await queryDatabase(text, [habitatId, branchName]);
    return result.rows as HabitatVersionRecord[];
  }
}

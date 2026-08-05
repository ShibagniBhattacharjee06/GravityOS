import { pool, queryDatabase } from '../config/database.js';
import { HabitatRecord, HabitatVersionRecord, HabitatRepository } from '../repositories/habitat.repository.js';
import { MissionService } from './mission.service.js';
import { CreateHabitatDTO, CreateHabitatVersionDTO } from '../schemas/habitat.schema.js';

export class HabitatService {
  private static async getMaterialIdByKey(materialKey: string): Promise<string> {
    const res = await queryDatabase('SELECT id FROM materials WHERE key = $1 LIMIT 1', [materialKey]);
    if (res.rows.length === 0) {
      const fallback = await queryDatabase("SELECT id FROM materials WHERE key = 'CARBON_FIBER_COMPOSITE' LIMIT 1");
      return fallback.rows[0].id;
    }
    return res.rows[0].id;
  }

  /**
   * Executes atomic database transaction:
   * 1. Create Habitat
   * 2. Create v1.0 HabitatVersion
   * 3. Insert Audit Log
   * If any step fails, transaction rolls back automatically!
   */
  static async createHabitatTransactional(
    userId: string,
    dto: CreateHabitatDTO
  ): Promise<{ habitat: HabitatRecord; initialVersion: HabitatVersionRecord }> {
    await MissionService.getMissionById(dto.missionId);

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Step 1: Insert parent habitat
      const habitatRes = await client.query(
        `INSERT INTO habitats (mission_id, name, description) VALUES ($1, $2, $3) RETURNING *`,
        [dto.missionId, dto.name, dto.description || null]
      );
      const habitat = habitatRes.rows[0] as HabitatRecord;

      // Step 2: Resolve material ID
      const matRes = await client.query(`SELECT id FROM materials WHERE key = $1 LIMIT 1`, [dto.materialKey]);
      const materialId = matRes.rows.length > 0 ? matRes.rows[0].id : (await client.query(`SELECT id FROM materials LIMIT 1`)).rows[0].id;

      // Step 3: Insert initial version 1
      const versionRes = await client.query(
        `INSERT INTO habitat_versions (
          habitat_id, version_number, branch_name, commit_message, parent_version_id,
          radius_meters, rpm, deck_count, spoke_count, crew_capacity, material_id, payload_mass_tons, author_id
        ) VALUES ($1, 1, 'main', 'v1.0 Initial Baseline Habitat Design', NULL, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          habitat.id,
          dto.radiusMeters,
          dto.rpm,
          dto.deckCount,
          dto.spokeCount,
          dto.crewCapacity,
          materialId,
          dto.payloadMassTons,
          userId,
        ]
      );
      const initialVersion = versionRes.rows[0] as HabitatVersionRecord;

      // Step 4: Link active_version_id
      await client.query(`UPDATE habitats SET active_version_id = $1 WHERE id = $2`, [initialVersion.id, habitat.id]);

      // Step 5: Audit Log entry
      await client.query(
        `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
         VALUES ($1, 'CREATE_HABITAT', 'HABITAT', $2, $3)`,
        [userId, habitat.id, JSON.stringify({ name: dto.name, initialVersionId: initialVersion.id })]
      );

      await client.query('COMMIT');
      habitat.active_version_id = initialVersion.id;

      return { habitat, initialVersion };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  static async createNewVersion(
    habitatId: string,
    userId: string,
    dto: CreateHabitatVersionDTO
  ): Promise<HabitatVersionRecord> {
    await HabitatRepository.findHabitatById(habitatId);
    const materialId = await this.getMaterialIdByKey(dto.materialKey);

    return HabitatRepository.createVersion({
      habitatId,
      commitMessage: dto.commitMessage,
      branchName: dto.branchName || 'main',
      parentVersionId: dto.parentVersionId || null,
      radiusMeters: dto.radiusMeters,
      rpm: dto.rpm,
      deckCount: dto.deckCount,
      spokeCount: dto.spokeCount,
      crewCapacity: dto.crewCapacity,
      materialId,
      payloadMassTons: dto.payloadMassTons,
      authorId: userId,
    });
  }

  static async getHabitatById(id: string): Promise<HabitatRecord> {
    const habitat = await HabitatRepository.findHabitatById(id);
    if (!habitat) {
      const error: any = new Error(`Habitat with ID '${id}' not found.`);
      error.statusCode = 404;
      throw error;
    }
    return habitat;
  }

  static async getMissionHabitats(missionId: string): Promise<HabitatRecord[]> {
    return HabitatRepository.findAllByMission(missionId);
  }

  static async getVersionHistory(habitatId: string, branchName: string = 'main'): Promise<HabitatVersionRecord[]> {
    return HabitatRepository.getVersionHistory(habitatId, branchName);
  }
}

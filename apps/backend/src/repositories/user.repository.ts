import { queryDatabase } from '../config/database.js';
import { UserRecord, UserRole } from '../types/auth.js';

export class UserRepository {
  static async findByEmail(email: string): Promise<UserRecord | null> {
    const text = `
      SELECT id, email, password_hash, full_name, organization, role, google_id, created_at, updated_at
      FROM users
      WHERE LOWER(email) = LOWER($1)
      LIMIT 1;
    `;
    const result = await queryDatabase(text, [email]);
    if (result.rows.length === 0) return null;
    return result.rows[0] as UserRecord;
  }

  static async findById(id: string): Promise<UserRecord | null> {
    const text = `
      SELECT id, email, password_hash, full_name, organization, role, google_id, created_at, updated_at
      FROM users
      WHERE id = $1
      LIMIT 1;
    `;
    const result = await queryDatabase(text, [id]);
    if (result.rows.length === 0) return null;
    return result.rows[0] as UserRecord;
  }

  static async findByGoogleId(googleId: string): Promise<UserRecord | null> {
    const text = `
      SELECT id, email, password_hash, full_name, organization, role, google_id, created_at, updated_at
      FROM users
      WHERE google_id = $1
      LIMIT 1;
    `;
    const result = await queryDatabase(text, [googleId]);
    if (result.rows.length === 0) return null;
    return result.rows[0] as UserRecord;
  }

  static async createUser(data: {
    email: string;
    passwordHash: string | null;
    fullName: string;
    organization?: string | null;
    role: UserRole;
    googleId?: string | null;
  }): Promise<UserRecord> {
    const text = `
      INSERT INTO users (email, password_hash, full_name, organization, role, google_id)
      VALUES (LOWER($1), $2, $3, $4, $5, $6)
      RETURNING id, email, password_hash, full_name, organization, role, google_id, created_at, updated_at;
    `;
    const params = [
      data.email,
      data.passwordHash,
      data.fullName,
      data.organization || null,
      data.role,
      data.googleId || null,
    ];

    const result = await queryDatabase(text, params);
    return result.rows[0] as UserRecord;
  }

  static async updateGoogleId(userId: string, googleId: string): Promise<void> {
    const text = `
      UPDATE users
      SET google_id = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2;
    `;
    await queryDatabase(text, [googleId, userId]);
  }
}

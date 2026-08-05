import fs from 'fs';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://gravityos:gravityos_secure_pass@localhost:5432/gravityos_db',
});

async function runMigrations() {
  const client = await pool.connect();
  console.log('[Migration Runner] Connected to PostgreSQL Database.');

  try {
    const migrationsDir = path.join(process.cwd(), 'database', 'migrations');
    const files = fs
      .readdirSync(migrationsDir)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    console.log(`[Migration Runner] Found ${files.length} migration file(s).`);

    for (const file of files) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf-8');
      console.log(`[Migration Runner] Executing migration: ${file}...`);
      await client.query(sql);
      console.log(`[Migration Runner] Successfully applied ${file}.`);
    }

    console.log('[Migration Runner] All migrations executed successfully.');
  } catch (err) {
    console.error('[Migration Runner] Migration execution failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();

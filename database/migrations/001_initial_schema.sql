-- GravityOS Production Database Schema - Migration 001: Initial Core Schema (25 Tables)
-- Features: Optimistic Locking, Soft Delete, Git-style Branching, pgvector

BEGIN;

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 2. Define Enum Types
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('ADMIN', 'ENGINEER', 'RESEARCHER', 'STUDENT');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE org_role AS ENUM ('OWNER', 'ADMIN', 'MEMBER', 'VIEWER');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE mission_type AS ENUM (
      'CARGO_TRANSIT',
      'CREW_HABITAT',
      'EMERGENCY_RESUPPLY',
      'LUNAR_CYCLER',
      'MARS_TRANSFER',
      'DEEP_SPACE_STATION'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE comfort_zone AS ENUM ('OPTIMAL', 'ACCEPTABLE', 'ELEVATED_RISK', 'UNACCEPTABLE');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE notification_status AS ENUM ('UNREAD', 'READ', 'ARCHIVED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE recommendation_status AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'IMPLEMENTED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE kb_source_type AS ENUM ('NASA', 'ESA', 'JAXA', 'ISRO', 'RESEARCH_PAPER', 'INTERNAL_DOC');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 3. Schema Migrations Tracking Table
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  full_name VARCHAR(255) NOT NULL,
  organization VARCHAR(255),
  role user_role NOT NULL DEFAULT 'ENGINEER',
  google_id VARCHAR(255) UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Organizations
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Organization Members
CREATE TABLE IF NOT EXISTS organization_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role org_role NOT NULL DEFAULT 'MEMBER',
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(organization_id, user_id)
);

-- 7. Engineering Projects Table (Soft Delete + Optimistic Lock)
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  version_lock INT NOT NULL DEFAULT 1,
  deleted_at TIMESTAMP WITH TIME ZONE,
  deleted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Missions Table (Soft Delete + Optimistic Lock)
CREATE TABLE IF NOT EXISTS missions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  mission_type mission_type NOT NULL DEFAULT 'CREW_HABITAT',
  description TEXT,
  target_launch_year INT CHECK (target_launch_year >= 2025 AND target_launch_year <= 2150),
  version_lock INT NOT NULL DEFAULT 1,
  deleted_at TIMESTAMP WITH TIME ZONE,
  deleted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Structural Materials Library
CREATE TABLE IF NOT EXISTS materials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  density_kg_m3 NUMERIC(10, 2) NOT NULL CHECK (density_kg_m3 > 0),
  yield_strength_mpa NUMERIC(10, 2) NOT NULL CHECK (yield_strength_mpa > 0),
  safety_factor NUMERIC(4, 2) NOT NULL DEFAULT 1.5 CHECK (safety_factor >= 1.0),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Simulation Presets Table
CREATE TABLE IF NOT EXISTS simulation_presets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  preset_radius_m NUMERIC(10, 4) NOT NULL,
  preset_rpm NUMERIC(8, 4) NOT NULL,
  preset_deck_count INT NOT NULL DEFAULT 1,
  preset_spoke_count INT NOT NULL DEFAULT 4,
  preset_material_key VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Habitats Table (Soft Delete)
CREATE TABLE IF NOT EXISTS habitats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mission_id UUID NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  active_version_id UUID,
  deleted_at TIMESTAMP WITH TIME ZONE,
  deleted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Habitat Versions Table (Git-like Branching + Version Lock)
CREATE TABLE IF NOT EXISTS habitat_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habitat_id UUID NOT NULL REFERENCES habitats(id) ON DELETE CASCADE,
  version_number INT NOT NULL CHECK (version_number >= 1),
  branch_name VARCHAR(100) NOT NULL DEFAULT 'main',
  commit_message VARCHAR(500) NOT NULL DEFAULT 'Initial design snapshot',
  parent_version_id UUID REFERENCES habitat_versions(id) ON DELETE SET NULL,
  radius_meters NUMERIC(10, 4) NOT NULL CHECK (radius_meters >= 5.0 AND radius_meters <= 2000.0),
  rpm NUMERIC(8, 4) NOT NULL CHECK (rpm >= 0.1 AND rpm <= 20.0),
  deck_count INT NOT NULL DEFAULT 1 CHECK (deck_count >= 1 AND deck_count <= 20),
  spoke_count INT NOT NULL DEFAULT 4 CHECK (spoke_count >= 2 AND spoke_count <= 32),
  crew_capacity INT NOT NULL DEFAULT 10 CHECK (crew_capacity >= 1),
  material_id UUID NOT NULL REFERENCES materials(id) ON DELETE RESTRICT,
  payload_mass_tons NUMERIC(12, 4) NOT NULL DEFAULT 500.0 CHECK (payload_mass_tons > 0),
  version_lock INT NOT NULL DEFAULT 1,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(habitat_id, branch_name, version_number)
);

ALTER TABLE habitats ADD CONSTRAINT fk_active_version 
  FOREIGN KEY (active_version_id) REFERENCES habitat_versions(id) ON DELETE SET NULL;

-- 13. Deck Configurations Table
CREATE TABLE IF NOT EXISTS deck_configurations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habitat_version_id UUID NOT NULL REFERENCES habitat_versions(id) ON DELETE CASCADE,
  deck_number INT NOT NULL CHECK (deck_number >= 1),
  deck_radius_meters NUMERIC(10, 4) NOT NULL CHECK (deck_radius_meters > 0),
  purpose VARCHAR(255) NOT NULL,
  floor_area_sqm NUMERIC(10, 2) NOT NULL CHECK (floor_area_sqm > 0),
  effective_g_fraction NUMERIC(6, 4) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(habitat_version_id, deck_number)
);

-- 14. Simulation Runs Table
CREATE TABLE IF NOT EXISTS simulation_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habitat_version_id UUID NOT NULL REFERENCES habitat_versions(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
  execution_time_ms INT NOT NULL,
  executed_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. Simulation Metrics Table
CREATE TABLE IF NOT EXISTS simulation_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  simulation_run_id UUID NOT NULL REFERENCES simulation_runs(id) ON DELETE CASCADE,
  metric_key VARCHAR(100) NOT NULL,
  metric_value NUMERIC(14, 6) NOT NULL,
  unit VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(simulation_run_id, metric_key)
);

-- 16. Simulation Artifacts Table
CREATE TABLE IF NOT EXISTS simulation_artifacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  simulation_run_id UUID NOT NULL REFERENCES simulation_runs(id) ON DELETE CASCADE,
  artifact_type VARCHAR(100) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. Optimization Jobs Table
CREATE TABLE IF NOT EXISTS optimization_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habitat_version_id UUID NOT NULL REFERENCES habitat_versions(id) ON DELETE CASCADE,
  target_gravity_g NUMERIC(6, 4) NOT NULL,
  max_rpm NUMERIC(6, 4) NOT NULL,
  max_radius_m NUMERIC(10, 4) NOT NULL,
  optimized_radius_m NUMERIC(10, 4),
  optimized_rpm NUMERIC(8, 4),
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  result_summary JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- 18. AI Conversations Table
CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mission_id UUID REFERENCES missions(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL DEFAULT 'New Engineering Session',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 19. AI Messages Table
CREATE TABLE IF NOT EXISTS ai_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  sender VARCHAR(50) NOT NULL CHECK (sender IN ('USER', 'ASSISTANT', 'SYSTEM')),
  content TEXT NOT NULL,
  referenced_standards JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 20. AI Recommendations Table
CREATE TABLE IF NOT EXISTS ai_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mission_id UUID NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  recommendation TEXT NOT NULL,
  confidence_score NUMERIC(4, 3) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1.0),
  status recommendation_status NOT NULL DEFAULT 'PENDING',
  actioned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  actioned_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 21. KB Sources Table
CREATE TABLE IF NOT EXISTS kb_sources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_type kb_source_type NOT NULL DEFAULT 'NASA',
  name VARCHAR(255) NOT NULL,
  agency VARCHAR(100) NOT NULL,
  document_code VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 22. Knowledge Base Documents Table
CREATE TABLE IF NOT EXISTS kb_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_id UUID REFERENCES kb_sources(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  source_doc VARCHAR(255) NOT NULL,
  chunk_content TEXT NOT NULL,
  page_number INT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 23. Vector Embeddings Table
CREATE TABLE IF NOT EXISTS kb_embeddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID NOT NULL REFERENCES kb_documents(id) ON DELETE CASCADE,
  embedding vector(1536),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 24. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status notification_status NOT NULL DEFAULT 'UNREAD',
  link_url VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 25. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID,
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Performance & Soft Delete Indexes
CREATE INDEX IF NOT EXISTS idx_projects_active ON projects(user_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_missions_active ON missions(project_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_habitats_active ON habitats(mission_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_habitat_versions_branch ON habitat_versions(habitat_id, branch_name);
CREATE INDEX IF NOT EXISTS idx_kb_embeddings_vector ON kb_embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Record Initial Migration
INSERT INTO schema_migrations (version, name) VALUES (1, '001_initial_schema_full_prod') ON CONFLICT DO NOTHING;

COMMIT;

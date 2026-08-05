-- GravityOS Production Database Schema
-- Includes PostgreSQL extensions, relational schema, indexes, and pgvector store

-- Enable pgvector extension for RAG search
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Enum Types
CREATE TYPE user_role AS ENUM ('ADMIN', 'ENGINEER', 'RESEARCHER', 'STUDENT');
CREATE TYPE mission_target AS ENUM (
  'MOON_ORBITAL',
  'MARS_TRANSFER_CYCLER',
  'MARS_SURFACE_STATION',
  'DEEP_SPACE_TRANSIT',
  'LEO_COMMERCIAL_HABITAT'
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  full_name VARCHAR(255) NOT NULL,
  organization VARCHAR(255),
  role user_role DEFAULT 'ENGINEER',
  google_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  mission_target mission_target NOT NULL DEFAULT 'DEEP_SPACE_TRANSIT',
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Habitat Configurations Table
CREATE TABLE IF NOT EXISTS habitats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  radius_meters NUMERIC(10, 4) NOT NULL CHECK (radius_meters > 0),
  rpm NUMERIC(8, 4) NOT NULL CHECK (rpm > 0),
  deck_count INT NOT NULL DEFAULT 1 CHECK (deck_count >= 1),
  spoke_count INT NOT NULL DEFAULT 4 CHECK (spoke_count >= 2),
  crew_capacity INT NOT NULL DEFAULT 10 CHECK (crew_capacity > 0),
  material_key VARCHAR(100) NOT NULL DEFAULT 'CARBON_FIBER_COMPOSITE',
  payload_mass_tons NUMERIC(12, 4) NOT NULL DEFAULT 500.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Simulation Run History Table
CREATE TABLE IF NOT EXISTS simulation_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habitat_id UUID NOT NULL REFERENCES habitats(id) ON DELETE CASCADE,
  inputs JSONB NOT NULL,
  physics_outputs JSONB NOT NULL,
  comfort_score NUMERIC(5, 2) NOT NULL,
  gravity_fraction_g NUMERIC(8, 4) NOT NULL,
  hoop_stress_mpa NUMERIC(10, 4) NOT NULL,
  executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Knowledge Base Documents (for AI RAG)
CREATE TABLE IF NOT EXISTS kb_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  source_doc VARCHAR(255) NOT NULL, -- e.g. "NASA-STD-3001-VOL-2"
  chunk_content TEXT NOT NULL,
  page_number INT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Vector Embeddings for RAG (OpenAI 1536-dim embeddings)
CREATE TABLE IF NOT EXISTS kb_embeddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID NOT NULL REFERENCES kb_documents(id) ON DELETE CASCADE,
  embedding vector(1536),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for high-performance lookup
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_habitats_project_id ON habitats(project_id);
CREATE INDEX IF NOT EXISTS idx_simulation_runs_habitat_id ON simulation_runs(habitat_id);
CREATE INDEX IF NOT EXISTS idx_kb_embeddings_vec ON kb_embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Initial System Seed Data (Default Admin User & Baseline NASA Standard Doc)
INSERT INTO users (id, email, password_hash, full_name, organization, role)
VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'admin@gravityos.space',
  '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', -- hashed 'admin123'
  'GravityOS Principal Architect',
  'GravityOS Core Engineering',
  'ADMIN'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO kb_documents (id, title, source_doc, chunk_content, page_number)
VALUES (
  'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
  'NASA-STD-3001 Volume 2: Human Integration Design Handbook - Artificial Gravity Requirements',
  'NASA-STD-3001',
  'For un-adapted human personnel in rotating habitats, rotation speeds exceeding 4.0 RPM introduce significant cross-coupling angular accelerations during head movements, resulting in motion sickness and vestibular illusion. Optimal comfort is achieved between 1.0 RPM and 3.0 RPM with artificial gravity levels between 0.3g and 1.0g. Head-to-foot gravity gradients must not exceed 15%.',
  142
) ON CONFLICT DO NOTHING;

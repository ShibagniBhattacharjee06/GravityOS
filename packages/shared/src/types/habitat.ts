import { z } from 'zod';
import { HabitatPhysicsOutput } from './physics.js';

export const MissionTypeSchema = z.enum([
  'CARGO_TRANSIT',
  'CREW_HABITAT',
  'EMERGENCY_RESUPPLY',
  'LUNAR_CYCLER',
  'MARS_TRANSFER',
  'DEEP_SPACE_STATION',
]);

export type MissionType = z.infer<typeof MissionTypeSchema>;

export interface Mission {
  id: string;
  projectId: string;
  name: string;
  missionType: MissionType;
  description?: string;
  targetLaunchYear?: number;
  createdAt: string;
  updatedAt: string;
}

export const CreateMissionSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(3).max(255),
  missionType: MissionTypeSchema,
  description: z.string().optional(),
  targetLaunchYear: z.number().int().min(2025).max(2150).optional(),
});

export interface Habitat {
  id: string;
  missionId: string;
  name: string;
  description?: string;
  activeVersionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HabitatVersion {
  id: string;
  habitatId: string;
  versionNumber: number;
  commitMessage: string;
  parentVersionId?: string;
  radiusMeters: number;
  rpm: number;
  deckCount: number;
  spokeCount: number;
  crewCapacity: number;
  materialId: string;
  payloadMassTons: number;
  authorId: string;
  createdAt: string;
}

export interface SimulationArtifact {
  id: string;
  simulationRunId: string;
  artifactType: 'PDF_REPORT' | 'CORIOLIS_HEATMAP_SVG' | '3D_SNAPSHOT_PNG' | 'TELEMETRY_JSON';
  filePath: string;
  fileSizeBytes: number;
  mimeType: string;
  createdAt: string;
}

export interface SimulationResultRecord {
  id: string;
  habitatVersionId: string;
  physicsOutput: HabitatPhysicsOutput;
  executedBy: string;
  executedAt: string;
  artifacts?: SimulationArtifact[];
}

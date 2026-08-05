import { z } from 'zod';

export const CreateHabitatSchema = z.object({
  missionId: z.string().uuid('Invalid mission ID format'),
  name: z.string().min(3, 'Habitat name must be at least 3 characters').max(255),
  description: z.string().max(1000).optional(),
  radiusMeters: z.number().positive().min(5.0).max(2000.0),
  rpm: z.number().positive().min(0.1).max(20.0),
  deckCount: z.number().int().min(1).max(20).default(1),
  spokeCount: z.number().int().min(2).max(32).default(4),
  crewCapacity: z.number().int().min(1).default(10),
  materialKey: z.string().default('CARBON_FIBER_COMPOSITE'),
  payloadMassTons: z.number().positive().default(500.0),
});

export const CreateHabitatVersionSchema = z.object({
  commitMessage: z.string().min(3, 'Commit message must describe design changes').max(500),
  branchName: z.string().default('main'),
  radiusMeters: z.number().positive().min(5.0).max(2000.0),
  rpm: z.number().positive().min(0.1).max(20.0),
  deckCount: z.number().int().min(1).max(20),
  spokeCount: z.number().int().min(2).max(32),
  crewCapacity: z.number().int().min(1),
  materialKey: z.string(),
  payloadMassTons: z.number().positive(),
  parentVersionId: z.string().uuid().optional(),
});

export type CreateHabitatDTO = z.infer<typeof CreateHabitatSchema>;
export type CreateHabitatVersionDTO = z.infer<typeof CreateHabitatVersionSchema>;

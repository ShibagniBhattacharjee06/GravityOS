import { z } from 'zod';
import { MissionTypeSchema } from '@gravityos/shared';

export const CreateMissionSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format'),
  name: z.string().min(3, 'Mission name must be at least 3 characters').max(255),
  missionType: MissionTypeSchema,
  description: z.string().max(1000).optional(),
  targetLaunchYear: z
    .number()
    .int()
    .min(2025, 'Launch year must be 2025 or later')
    .max(2150, 'Launch year must be prior to 2150')
    .optional(),
});

export const UpdateMissionSchema = z.object({
  name: z.string().min(3).max(255).optional(),
  missionType: MissionTypeSchema.optional(),
  description: z.string().max(1000).optional(),
  targetLaunchYear: z.number().int().min(2025).max(2150).optional(),
});

export type CreateMissionDTO = z.infer<typeof CreateMissionSchema>;
export type UpdateMissionDTO = z.infer<typeof UpdateMissionSchema>;

import { z } from 'zod';

export const CreateProjectSchema = z.object({
  name: z.string().min(3, 'Project name must be at least 3 characters').max(255),
  description: z.string().max(1000).optional(),
  organizationId: z.string().uuid().optional(),
  isPublic: z.boolean().default(false),
});

export const UpdateProjectSchema = CreateProjectSchema.partial();

export type CreateProjectDTO = z.infer<typeof CreateProjectSchema>;
export type UpdateProjectDTO = z.infer<typeof UpdateProjectSchema>;
